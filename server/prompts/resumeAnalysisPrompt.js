const getResumeAnalysisPrompt = (extractedText) => {
  return `You are an expert technical recruiter and resume intelligence analyst.
Analyze the following extracted text from a candidate's resume and return a detailed, structured JSON response.

CRITICAL INSTRUCTIONS:
1. Extract ONLY facts present in the resume text. Do NOT fabricate or invent names, companies, projects, or credentials.
2. If a field is not present in the resume, leave it as an empty string, empty array, or null.
3. Categorize technical skills carefully into programming languages, frameworks, libraries, databases, and tools.
4. Provide actionable insights for preparing interview questions tailored to their background.
5. Return ONLY a valid JSON object matching the exact schema below. Do not include markdown code block backticks, explanatory text, or preamble.

SCHEMA:
{
  "parsedData": {
    "name": "Candidate Name or empty string",
    "email": "Candidate Email or empty string",
    "phone": "Candidate Phone or empty string",
    "summary": "Professional summary or brief overview",
    "education": [
      {
        "degree": "Degree (e.g., B.S., M.S.)",
        "field": "Field of Study (e.g., Computer Science)",
        "institution": "University / College name",
        "year": "Graduation year or date range",
        "gpa": "GPA if mentioned"
      }
    ],
    "skills": ["General or categorized skills list"],
    "programmingLanguages": ["JavaScript", "Python", etc.],
    "frameworks": ["React", "Express", "Django", etc.],
    "technologies": ["Docker", "MongoDB", "AWS", etc.],
    "projects": [
      {
        "title": "Project Title",
        "description": "Project overview",
        "technologies": ["tech used"],
        "link": "URL if present",
        "role": "Role in project if mentioned",
        "highlights": ["Key achievements / metrics / features"]
      }
    ],
    "experience": [
      {
        "title": "Job Title",
        "company": "Company Name",
        "duration": "Duration / Date range",
        "location": "Location if present",
        "responsibilities": ["Bullet point accomplishments"]
      }
    ],
    "internships": [
      {
        "title": "Internship Title",
        "company": "Company Name",
        "duration": "Duration / Date range",
        "responsibilities": ["Responsibilities"]
      }
    ],
    "achievements": ["Awards, honors, competitions"],
    "certifications": ["Certificates, licenses"]
  },
  "aiAnalysis": {
    "overallSummary": "High-level summary of candidate strengths and profile",
    "experienceLevel": "Beginner | Intermediate | Advanced",
    "primaryRole": "e.g., Full Stack Developer, Backend Engineer, Frontend Engineer, Data Analyst, etc.",
    "skillHighlights": ["Top 3-5 strongest technical competencies"],
    "strengths": ["Key candidate strengths"],
    "areasForInterview": ["Key areas to probe during the technical interview"],
    "recommendedInterviewTopics": ["Topics to focus on based on listed projects and tech stack"]
  }
}

RESUME TEXT:
---
${extractedText.substring(0, 15000)}
---`;
};

module.exports = { getResumeAnalysisPrompt };
