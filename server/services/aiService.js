const { getGenerativeModel, isGeminiConfigured } = require('../config/gemini');
const { getResumeAnalysisPrompt } = require('../prompts/resumeAnalysisPrompt');
const { getNextQuestionPrompt } = require('../prompts/questionGenerationPrompt');
const { getAnswerEvaluationPrompt } = require('../prompts/answerEvaluationPrompt');
const { getReportGenerationPrompt } = require('../prompts/reportGenerationPrompt');
const { getRoadmapPrompt } = require('../prompts/roadmapPrompt');

/**
 * Clean and parse JSON response from Gemini API, removing markdown fences or artifacts
 */
const cleanAndParseJSON = (text) => {
  if (!text || typeof text !== 'string') {
    throw new Error('Empty response received from AI model');
  }

  let cleaned = text.trim();

  // Remove markdown code blocks if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  cleaned = cleaned.trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // Attempt regex extraction of first JSON object or array
    const jsonMatch = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (innerErr) {
        // Fall through
      }
    }
    console.error('Failed to parse AI output as JSON. Raw output:', cleaned.substring(0, 300));
    throw new Error(`AI generated response could not be parsed as valid JSON: ${err.message}`);
  }
};

/**
 * Call Gemini model with proper error handling and model fallback
 */
const callGeminiModel = async (promptText) => {
  if (!isGeminiConfigured()) {
    const error = new Error('GEMINI_API_KEY is not configured. Please supply a valid Google Gemini API key in the server configuration.');
    error.status = 503;
    error.code = 'GEMINI_KEY_MISSING';
    throw error;
  }

  const candidateModels = [
    process.env.GEMINI_MODEL,
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash'
  ].filter(Boolean);

  let lastError = null;

  for (const modelName of candidateModels) {
    try {
      const model = getGenerativeModel(modelName);
      
      // Fast 8s timeout to avoid any sluggishness
      const generatePromise = model.generateContent(promptText);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout after 8s on model ${modelName}`)), 8000)
      );

      const result = await Promise.race([generatePromise, timeoutPromise]);
      const response = await result.response;
      const text = response.text();
      return cleanAndParseJSON(text);
    } catch (error) {
      lastError = error;
      console.warn(`Model ${modelName} call notice: ${error.message}. Trying next candidate if available...`);
      if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key not valid')) {
        const authErr = new Error('The configured GEMINI_API_KEY is invalid. Please verify your Google AI Studio API key.');
        authErr.status = 401;
        throw authErr;
      }
    }
  }

  console.error('All Gemini candidate models failed:', lastError?.message);
  throw new Error(`AI Service Error: ${lastError?.message || 'Model service unavailable'}`);
};

/**
 * Analyze resume text and extract structured entities and interview areas
 */
const analyzeResume = async (extractedText) => {
  const prompt = getResumeAnalysisPrompt(extractedText);
  return await callGeminiModel(prompt);
};

/**
 * Generate the next interview question adaptively
 */
const generateNextQuestion = async (options) => {
  const prompt = getNextQuestionPrompt(options);
  return await callGeminiModel(prompt);
};

/**
 * Evaluate candidate's answer
 */
const evaluateAnswer = async (options) => {
  const prompt = getAnswerEvaluationPrompt(options);
  return await callGeminiModel(prompt);
};

/**
 * Generate comprehensive final report
 */
const generateInterviewReport = async (options) => {
  const prompt = getReportGenerationPrompt(options);
  return await callGeminiModel(prompt);
};

/**
 * Generate personalized 7-day preparation roadmap
 */
const generatePreparationRoadmap = async (options) => {
  const prompt = getRoadmapPrompt(options);
  return await callGeminiModel(prompt);
};

module.exports = {
  analyzeResume,
  generateNextQuestion,
  evaluateAnswer,
  generateInterviewReport,
  generatePreparationRoadmap
};
