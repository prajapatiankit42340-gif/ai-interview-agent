const getReportGenerationPrompt = ({
  candidateName,
  interviewType,
  difficulty,
  resumeContext,
  questionsAndEvaluations
}) => {
  return `You are a Chief Talent Officer and Senior Technical Hiring Committee Chair evaluating an entire completed technical interview.

INTERVIEW OVERVIEW:
- Candidate Name: ${candidateName || 'Candidate'}
- Interview Type: ${interviewType}
- Target Difficulty: ${difficulty}
- Total Questions Conducted: ${questionsAndEvaluations.length}

RESUME CONTEXT:
${resumeContext ? JSON.stringify(resumeContext, null, 2) : 'General profile without resume'}

FULL INTERVIEW TRANSCRIPT & EVALUATIONS:
${JSON.stringify(questionsAndEvaluations, null, 2)}

TASK:
Produce an exhaustive, objective, professional Hiring Committee Performance Report.
Calculate the overall score on a 0-100 scale based on the aggregate quality of answers.
Assign one of the official performance verdicts: 'Excellent' (90-100), 'Strong' (80-89), 'Good' (70-79), 'Average' (60-69), or 'Needs Improvement' (<60).
Provide deep diagnostic feedback and clear areas of mastery and deficiency.
Return strictly valid JSON with no markdown formatting or code blocks.

SCHEMA:
{
  "overallScore": 0-100,
  "performanceVerdict": "Excellent | Strong | Good | Average | Needs Improvement",
  "scoreBreakdown": {
    "technicalScore": 0-100,
    "communicationScore": 0-100,
    "problemSolvingScore": 0-100,
    "resumeKnowledgeScore": 0-100,
    "projectExplanationScore": 0-100,
    "answerQualityScore": 0-100,
    "interviewCompletion": 100
  },
  "strengths": [
    "Specific technical or architectural mastery observed during the session",
    "Clear communication highlight",
    "Domain-specific strength"
  ],
  "weaknesses": [
    "Identified topic or concept where knowledge was shallow or flawed",
    "Communication gap",
    "Missing depth in specific tool or system design"
  ],
  "detailedAnswerAnalysis": [
    {
      "questionNumber": 1,
      "question": "Question text",
      "userAnswer": "Candidate response or [SKIPPED]",
      "score": 0-10,
      "evaluation": "Detailed constructive evaluation",
      "missingConcepts": ["concept1", "concept2"],
      "incorrectInformation": ["Any inaccuracies or 'None'"],
      "idealAnswer": "Exemplary answer summary",
      "improvementTip": "Key takeaway advice"
    }
  ],
  "personalizedFeedback": {
    "howToAnswerMoreClearly": "Structured actionable advice using frameworks like STAR or top-down explanation",
    "howToImproveTechnicalExplanations": "Advice on how to explain internal mechanics, trade-offs, and complexities",
    "howToImproveProjectExplanation": "Advice on how to articulate architecture, scale, and personal engineering impact",
    "howToImproveConfidence": "Specific tips to project poise, avoid hedge words, and stand behind technical choices",
    "howToImproveInterviewCommunication": "Communication style recommendations",
    "whatToStudyNext": [
      "Key topic 1 to revise immediately",
      "Key topic 2 to practice",
      "Key system design or coding area"
    ]
  }
}`;
};

module.exports = { getReportGenerationPrompt };
