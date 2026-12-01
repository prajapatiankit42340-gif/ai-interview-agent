const { extractTextFromPDF } = require('./pdfService');
const { analyzeResume } = require('./aiService');

const extractHeuristicData = (text) => {
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  
  const techCatalog = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'HTML', 'CSS', 'SQL',
    'React', 'Next.js', 'Vue', 'Angular', 'Node.js', 'Express', 'Django', 'Flask', 'Spring Boot', 'Redux', 'Tailwind',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Git', 'GraphQL', 'REST'
  ];
  
  const escapeRegex = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const detectedSkills = techCatalog.filter(s => new RegExp(`(^|\\W)${escapeRegex(s)}(\\W|$)`, 'i').test(text));

  // Determine potential role
  let primaryRole = 'Software Engineer';
  if (text.toLowerCase().includes('frontend') || text.toLowerCase().includes('react')) {
    primaryRole = 'Frontend Developer';
  } else if (text.toLowerCase().includes('backend') || text.toLowerCase().includes('node') || text.toLowerCase().includes('express')) {
    primaryRole = 'Backend Developer';
  } else if (text.toLowerCase().includes('full stack') || (text.toLowerCase().includes('react') && text.toLowerCase().includes('node'))) {
    primaryRole = 'Full Stack Developer';
  } else if (text.toLowerCase().includes('machine learning') || text.toLowerCase().includes('ai')) {
    primaryRole = 'AI / ML Engineer';
  } else if (text.toLowerCase().includes('data analyst') || text.toLowerCase().includes('power bi')) {
    primaryRole = 'Data Analyst';
  }

  return {
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0] : '',
    skills: detectedSkills.length > 0 ? detectedSkills : ['Software Engineering', 'Problem Solving'],
    primaryRole
  };
};

/**
 * Process uploaded PDF buffer: extract text and perform AI analysis
 * @param {Buffer} fileBuffer - The PDF file buffer
 * @param {string} originalName - Original filename
 * @returns {Promise<{ extractedText: string, parsedData: object, aiAnalysis: object }>}
 */
const parseAndAnalyzeResume = async (fileBuffer, originalName) => {
  // Step 1: Extract clean text from PDF
  const extractedText = await extractTextFromPDF(fileBuffer);
  const heuristics = extractHeuristicData(extractedText);

  // Step 2: Use AI to extract structured info and interview topics
  let analysisResult;
  try {
    analysisResult = await analyzeResume(extractedText);
  } catch (error) {
    console.warn(`AI resume analysis encountered an issue (${error.message}). Using extracted heuristics.`);
    analysisResult = {
      parsedData: {
        name: originalName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
        email: heuristics.email,
        phone: heuristics.phone,
        summary: `Resume parsed from ${originalName}. Contains candidate technical experience and qualifications.`,
        education: [],
        skills: heuristics.skills,
        programmingLanguages: heuristics.skills.filter(s => ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'SQL'].includes(s)),
        frameworks: heuristics.skills.filter(s => ['React', 'Next.js', 'Node.js', 'Express', 'Tailwind'].includes(s)),
        technologies: heuristics.skills.filter(s => ['MongoDB', 'PostgreSQL', 'Redis', 'Docker', 'AWS'].includes(s)),
        projects: [],
        experience: [],
        internships: [],
        achievements: [],
        certifications: []
      },
      aiAnalysis: {
        overallSummary: `Candidate with demonstrated skills in ${heuristics.skills.slice(0, 5).join(', ')}. Profile is ready for technical mock interview.`,
        experienceLevel: 'Intermediate',
        primaryRole: heuristics.primaryRole,
        skillHighlights: heuristics.skills.slice(0, 4),
        strengths: [`Strong practical familiarity with ${heuristics.skills.slice(0, 3).join(', ')}`],
        areasForInterview: heuristics.skills.slice(0, 3),
        recommendedInterviewTopics: heuristics.skills.slice(0, 5)
      }
    };
  }

  return {
    extractedText,
    parsedData: analysisResult.parsedData || {},
    aiAnalysis: analysisResult.aiAnalysis || {}
  };
};

module.exports = { parseAndAnalyzeResume };
