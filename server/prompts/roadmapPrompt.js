const getRoadmapPrompt = ({
  candidateName,
  interviewType,
  weaknesses = [],
  strengths = [],
  scoreBreakdown = {},
  topicsTested = []
}) => {
  return `You are a Principal Engineering Career Coach and technical mentor.
Create a hyper-personalized, realistic, 7-Day Technical Interview Preparation Roadmap tailored specifically to this candidate's performance weaknesses and target interview role.

CANDIDATE CONTEXT:
- Name: ${candidateName || 'Candidate'}
- Target Role / Interview: ${interviewType}
- Specific Weaknesses to Rectify: ${JSON.stringify(weaknesses)}
- Confirmed Strengths to Build On: ${JSON.stringify(strengths)}
- Score Overview: ${JSON.stringify(scoreBreakdown)}
- Topics Covered in Interview: ${JSON.stringify(topicsTested)}

ROADMAP STRUCTURE:
Design a coherent 7-day progression where:
- Days 1-2 tackle foundational technical gaps and core principles identified in the weaknesses.
- Days 3-4 focus on system architecture, API design, trade-offs, and practical code implementation.
- Day 5 focuses on deep project articulation and resume defense.
- Day 6 focuses on edge cases, scaling bottlenecks, and behavioral/technical communication.
- Day 7 is a full mock interview rehearsal and mental prep.

Return ONLY a valid JSON array of 7 objects matching the schema below. No markdown or code block fences.

SCHEMA:
[
  {
    "day": 1,
    "topic": "Concise Topic Name (e.g. Asynchronous JavaScript & Event Loop Mechanics)",
    "learningObjective": "Clear mastery objective for today",
    "recommendedPractice": "Hands-on coding exercise, whiteboarding exercise, or reading assignment",
    "questionsToPractice": [
      "Practice Question 1",
      "Practice Question 2",
      "Practice Question 3"
    ],
    "estimatedTime": "1.5 - 2 hours"
  }
]`;
};

module.exports = { getRoadmapPrompt };
