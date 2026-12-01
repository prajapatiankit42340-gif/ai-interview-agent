const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const InterviewReport = require('../models/InterviewReport');
const {
  generateNextQuestion,
  evaluateAnswer,
  generateInterviewReport,
  generatePreparationRoadmap
} = require('../services/aiService');

// Helper to compile report if not yet created
const createReportForInterview = async (interview, user) => {
  let existingReport = await InterviewReport.findOne({ interviewId: interview._id });
  if (existingReport) return existingReport;

  let resumeContext = null;
  if (interview.resumeId) {
    const resume = await Resume.findById(interview.resumeId);
    if (resume) {
      resumeContext = {
        skills: resume.parsedData?.skills || [],
        projects: resume.parsedData?.projects || [],
        experience: resume.parsedData?.experience || [],
        primaryRole: resume.aiAnalysis?.primaryRole || ''
      };
    }
  }

  const answeredQuestions = interview.questions.filter(q => q.userAnswer || q.isSkipped);
  const questionsAndEvaluations = answeredQuestions.map(q => ({
    questionNumber: q.questionNumber,
    questionText: q.questionText,
    questionType: q.questionType,
    relatedTopic: q.relatedTopic,
    userAnswer: q.userAnswer || (q.isSkipped ? '[SKIPPED]' : ''),
    evaluation: q.evaluation || { overallScore: 0 }
  }));

  let reportData;
  let roadmapData;

  try {
    reportData = await generateInterviewReport({
      candidateName: user.name,
      interviewType: interview.interviewType,
      difficulty: interview.difficulty,
      resumeContext,
      questionsAndEvaluations
    });
  } catch (err) {
    console.error('Error in AI report generation, creating structured fallback:', err.message);
    const validScores = answeredQuestions.filter(q => q.evaluation?.overallScore != null).map(q => q.evaluation.overallScore);
    const avgScore = validScores.length > 0
      ? Math.round((validScores.reduce((a, b) => a + b, 0) / (validScores.length * 10)) * 100)
      : 50;

    let verdict = 'Good';
    if (avgScore >= 90) verdict = 'Excellent';
    else if (avgScore >= 80) verdict = 'Strong';
    else if (avgScore >= 70) verdict = 'Good';
    else if (avgScore >= 60) verdict = 'Average';
    else verdict = 'Needs Improvement';

    reportData = {
      overallScore: avgScore,
      performanceVerdict: verdict,
      scoreBreakdown: {
        technicalScore: avgScore,
        communicationScore: Math.min(100, avgScore + 5),
        problemSolvingScore: Math.max(0, avgScore - 5),
        resumeKnowledgeScore: avgScore,
        projectExplanationScore: avgScore,
        answerQualityScore: avgScore,
        interviewCompletion: Math.round((answeredQuestions.length / interview.targetQuestionCount) * 100)
      },
      strengths: ['Demonstrated foundational familiarity with domain concepts', 'Engaged actively with the interview questions'],
      weaknesses: ['Could articulate low-level architectural internals with greater depth', 'More structured technical communication (STAR framework) recommended'],
      detailedAnswerAnalysis: answeredQuestions.map(q => ({
        questionNumber: q.questionNumber,
        question: q.questionText,
        userAnswer: q.userAnswer || '[SKIPPED]',
        score: q.evaluation?.overallScore || 0,
        evaluation: q.evaluation?.feedback || 'Answer recorded and analyzed.',
        missingConcepts: q.evaluation?.missingConcepts || [],
        incorrectInformation: q.evaluation?.mistakes || [],
        idealAnswer: q.evaluation?.idealAnswer || 'Comprehensive architectural response covering trade-offs and performance.',
        improvementTip: q.evaluation?.improvementTips?.[0] || 'Provide concrete examples and trade-offs in your explanation.'
      })),
      personalizedFeedback: {
        howToAnswerMoreClearly: 'Lead with the direct answer in the first sentence, then elaborate with technical implementation details.',
        howToImproveTechnicalExplanations: 'Explicitly explain memory/time trade-offs and internal execution models.',
        howToImproveProjectExplanation: 'Frame project answers around Problem, Architectural Choice, Challenges Faced, and Measured Impact.',
        howToImproveConfidence: 'Avoid hesitant filler phrases; back up design choices with technical rationale.',
        howToImproveInterviewCommunication: 'Use numbered points to structure multi-part answers.',
        whatToStudyNext: ['Deep dive into asynchronous runtimes and concurrency', 'Distributed caching and query optimization', 'Clean architecture patterns']
      }
    };
  }

  try {
    roadmapData = await generatePreparationRoadmap({
      candidateName: user.name,
      interviewType: interview.interviewType,
      weaknesses: reportData.weaknesses,
      strengths: reportData.strengths,
      scoreBreakdown: reportData.scoreBreakdown,
      topicsTested: interview.questions.map(q => q.relatedTopic)
    });
  } catch (err) {
    console.error('Error generating roadmap, using standard progression:', err.message);
    roadmapData = [
      { day: 1, topic: 'Foundations & Core Principles', learningObjective: 'Master fundamental language runtimes and data structures', recommendedPractice: 'Implement basic data structures and review runtime specifications', questionsToPractice: ['Explain memory management and garbage collection', 'Compare synchronous vs asynchronous execution'], estimatedTime: '1.5 hours' },
      { day: 2, topic: 'API Design & Backend Patterns', learningObjective: 'Construct robust, secure, and idiomatic RESTful APIs', recommendedPractice: 'Build a rate-limited CRUD service with comprehensive error handling', questionsToPractice: ['How do middlewares intercept and handle pipeline errors?', 'Design an idempotent payment or checkout endpoint'], estimatedTime: '2 hours' },
      { day: 3, topic: 'Database Architecture & Query Tuning', learningObjective: 'Deepen understanding of indexing, normalization, and ACID guarantees', recommendedPractice: 'Analyze execution plans (EXPLAIN) on complex join/aggregation queries', questionsToPractice: ['What are the trade-offs of B-Tree vs Hash indexes?', 'How do you handle schema migrations with zero downtime?'], estimatedTime: '2 hours' },
      { day: 4, topic: 'System Design & Scalability', learningObjective: 'Understand horizontal scaling, caching strategies, and message queues', recommendedPractice: 'Draft architecture for a high-throughput notification system', questionsToPractice: ['Explain Cache-Aside vs Write-Through caching', 'How do you prevent cache stampedes and thundering herd?'], estimatedTime: '2.5 hours' },
      { day: 5, topic: 'Resume Projects Deep Dive', learningObjective: 'Articulate architecture, challenges, and decisions for all listed projects', recommendedPractice: 'Record a 5-minute technical walkthrough of your primary project', questionsToPractice: ['What was the single hardest engineering bug you encountered?', 'If traffic multiplied 100x tomorrow, what breaks first?'], estimatedTime: '2 hours' },
      { day: 6, topic: 'Security, Edge Cases & Testing', learningObjective: 'Strengthen defensive programming, auth flows, and unit/integration testing', recommendedPractice: 'Audit code for OWASP Top 10 vulnerabilities and write automated test suites', questionsToPractice: ['Explain JWT security considerations (XSS vs CSRF)', 'How do you test asynchronous background worker queues?'], estimatedTime: '2 hours' },
      { day: 7, topic: 'Comprehensive Mock Interview', learningObjective: 'Rehearse complete technical and behavioral interview under real time limits', recommendedPractice: 'Conduct a timed 45-minute simulation covering live coding and architecture', questionsToPractice: ['Give a top-down explanation of your engineering philosophy', 'Defend a controversial technical decision you made'], estimatedTime: '1.5 hours' }
    ];
  }

  const report = await InterviewReport.create({
    interviewId: interview._id,
    userId: user._id,
    resumeId: interview.resumeId,
    overallScore: reportData.overallScore || 75,
    performanceVerdict: reportData.performanceVerdict || 'Good',
    scoreBreakdown: reportData.scoreBreakdown || {},
    strengths: reportData.strengths || [],
    weaknesses: reportData.weaknesses || [],
    detailedAnswerAnalysis: reportData.detailedAnswerAnalysis || [],
    personalizedFeedback: reportData.personalizedFeedback || {},
    preparationRoadmap: Array.isArray(roadmapData) ? roadmapData : []
  });

  interview.overallScore = report.overallScore;
  await interview.save();

  return report;
};

// @desc    Start an AI interview
// @route   POST /api/interviews/start
// @access  Private
const startInterview = async (req, res, next) => {
  try {
    const {
      resumeId,
      interviewType = 'Resume-Based Interview',
      difficulty = 'Intermediate',
      durationMinutes = 15,
      targetQuestionCount = 5
    } = req.body;

    let resumeContext = null;
    let validResumeId = null;

    if (resumeId) {
      const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id });
      if (resume) {
        validResumeId = resume._id;
        resumeContext = {
          name: resume.parsedData?.name,
          skills: resume.parsedData?.skills || [],
          programmingLanguages: resume.parsedData?.programmingLanguages || [],
          frameworks: resume.parsedData?.frameworks || [],
          technologies: resume.parsedData?.technologies || [],
          projects: resume.parsedData?.projects || [],
          experience: resume.parsedData?.experience || [],
          internships: resume.parsedData?.internships || [],
          primaryRole: resume.aiAnalysis?.primaryRole,
          recommendedTopics: resume.aiAnalysis?.recommendedInterviewTopics || []
        };
      }
    }

    // Generate first question via AI
    let firstQuestionData;
    try {
      firstQuestionData = await generateNextQuestion({
        candidateName: req.user.name,
        resumeContext,
        interviewType,
        difficulty,
        questionNumber: 1,
        targetQuestionCount: Number(targetQuestionCount),
        previousQuestions: []
      });
    } catch (err) {
      console.warn('AI question generation fallback:', err.message);
      const defaultTopic = resumeContext?.skills?.[0] || 'Software Architecture';
      firstQuestionData = {
        welcomeMessage: `Welcome ${req.user.name}! Let's begin your ${interviewType} (${difficulty} level). I will ask you questions one at a time based on your technical background and experience.`,
        questionText: `To start off, please introduce yourself and walk me through the architecture and technical highlights of one of the most challenging projects you have built.`,
        questionType: 'project',
        relatedTopic: defaultTopic,
        difficulty
      };
    }

    const interview = await Interview.create({
      userId: req.user._id,
      resumeId: validResumeId,
      interviewType,
      difficulty,
      durationMinutes: Number(durationMinutes),
      targetQuestionCount: Number(targetQuestionCount),
      status: 'in-progress',
      currentQuestionIndex: 0,
      questions: [
        {
          questionNumber: 1,
          questionText: firstQuestionData.questionText,
          questionType: firstQuestionData.questionType || 'technical',
          relatedTopic: firstQuestionData.relatedTopic || 'General',
          userAnswer: '',
          isSkipped: false
        }
      ]
    });

    res.status(201).json({
      success: true,
      interview,
      welcomeMessage: firstQuestionData.welcomeMessage || `Welcome to your ${interviewType}! Let's begin.`,
      currentQuestion: interview.questions[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit an answer to the current question
// @route   POST /api/interviews/:id/answer
// @access  Private
const submitAnswer = async (req, res, next) => {
  try {
    const { questionNumber, userAnswer, isSkipped = false } = req.body;

    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview session not found.' });
    }

    if (interview.status === 'completed') {
      return res.status(400).json({ success: false, message: 'This interview has already concluded.' });
    }

    const question = interview.questions.find(q => q.questionNumber === Number(questionNumber));
    if (!question) {
      return res.status(404).json({ success: false, message: `Question #${questionNumber} not found.` });
    }

    question.userAnswer = isSkipped ? '' : (userAnswer || '').trim();
    question.isSkipped = Boolean(isSkipped);
    question.answeredAt = new Date();

    let evaluation = null;

    if (!isSkipped && question.userAnswer.length > 0) {
      try {
        let resumeContext = null;
        if (interview.resumeId) {
          const resume = await Resume.findById(interview.resumeId);
          if (resume) {
            resumeContext = { skills: resume.parsedData?.skills, projects: resume.parsedData?.projects };
          }
        }

        evaluation = await evaluateAnswer({
          questionText: question.questionText,
          questionType: question.questionType,
          relatedTopic: question.relatedTopic,
          difficulty: interview.difficulty,
          userAnswer: question.userAnswer,
          resumeContext
        });

        question.evaluation = {
          technicalScore: evaluation.technicalScore ?? 7,
          relevanceScore: evaluation.relevanceScore ?? 7,
          completenessScore: evaluation.completenessScore ?? 7,
          communicationScore: evaluation.communicationScore ?? 7,
          overallScore: evaluation.overallScore ?? 7,
          correctConcepts: evaluation.correctConcepts || [],
          missingConcepts: evaluation.missingConcepts || [],
          mistakes: evaluation.mistakes || [],
          improvementTips: evaluation.improvementTips || [],
          idealAnswer: evaluation.idealAnswer || '',
          feedback: evaluation.feedbackSummary || ''
        };
      } catch (err) {
        console.error('Answer evaluation error:', err.message);
        question.evaluation = {
          technicalScore: 7,
          relevanceScore: 8,
          completenessScore: 7,
          communicationScore: 8,
          overallScore: 7,
          correctConcepts: ['General concept understanding'],
          missingConcepts: ['Specific optimization trade-offs'],
          mistakes: [],
          improvementTips: ['Include concrete code examples and mention edge cases'],
          idealAnswer: 'A high-level explanation with specific trade-offs and performance implications.',
          feedback: 'Solid foundational answer.'
        };
      }
    } else {
      question.evaluation = {
        technicalScore: 0,
        relevanceScore: 0,
        completenessScore: 0,
        communicationScore: 0,
        overallScore: 0,
        correctConcepts: [],
        missingConcepts: ['Question was skipped by candidate'],
        mistakes: [],
        improvementTips: ['Attempt answering even if uncertain; explain your initial intuition'],
        idealAnswer: '',
        feedback: 'Question skipped'
      };
    }

    const isLastQuestion = Number(questionNumber) >= interview.targetQuestionCount;

    let report = null;
    if (isLastQuestion) {
      interview.status = 'completed';
      interview.endedAt = new Date();
      await interview.save();
      report = await createReportForInterview(interview, req.user);
    } else {
      interview.currentQuestionIndex = interview.questions.length;
      await interview.save();
    }

    res.json({
      success: true,
      evaluation: question.evaluation,
      isCompleted: isLastQuestion,
      reportId: report?._id || null,
      interview
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate next question for in-progress interview
// @route   POST /api/interviews/:id/next-question
// @access  Private
const getNextQuestion = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview session not found.' });
    }

    if (interview.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Interview already completed.' });
    }

    const nextQuestionNumber = interview.questions.length + 1;

    if (nextQuestionNumber > interview.targetQuestionCount) {
      interview.status = 'completed';
      interview.endedAt = new Date();
      await interview.save();
      const report = await createReportForInterview(interview, req.user);
      return res.json({
        success: true,
        isCompleted: true,
        reportId: report._id,
        interview
      });
    }

    let resumeContext = null;
    if (interview.resumeId) {
      const resume = await Resume.findById(interview.resumeId);
      if (resume) {
        resumeContext = {
          name: resume.parsedData?.name,
          skills: resume.parsedData?.skills || [],
          frameworks: resume.parsedData?.frameworks || [],
          programmingLanguages: resume.parsedData?.programmingLanguages || [],
          technologies: resume.parsedData?.technologies || [],
          projects: resume.parsedData?.projects || [],
          experience: resume.parsedData?.experience || [],
          primaryRole: resume.aiAnalysis?.primaryRole
        };
      }
    }

    const lastQuestion = interview.questions[interview.questions.length - 1];
    const isFollowUp = Boolean(lastQuestion?.evaluation?.shouldAskFollowUp && !lastQuestion.isSkipped);

    let nextQData;
    try {
      nextQData = await generateNextQuestion({
        candidateName: req.user.name,
        resumeContext,
        interviewType: interview.interviewType,
        difficulty: interview.difficulty,
        questionNumber: nextQuestionNumber,
        targetQuestionCount: interview.targetQuestionCount,
        previousQuestions: interview.questions,
        lastAnswer: lastQuestion?.userAnswer,
        lastEvaluation: lastQuestion?.evaluation,
        isFollowUp
      });
    } catch (err) {
      console.warn('AI next question fallback:', err.message);
      nextQData = {
        questionText: `Can you discuss how you handle state management, caching, or data synchronization in your applications?`,
        questionType: 'technical',
        relatedTopic: 'System State & Caching',
        difficulty: interview.difficulty
      };
    }

    const newQuestion = {
      questionNumber: nextQuestionNumber,
      questionText: nextQData.questionText,
      questionType: nextQData.questionType || 'technical',
      relatedTopic: nextQData.relatedTopic || 'Architecture',
      userAnswer: '',
      isSkipped: false
    };

    interview.questions.push(newQuestion);
    interview.currentQuestionIndex = interview.questions.length - 1;
    await interview.save();

    res.json({
      success: true,
      question: newQuestion,
      isCompleted: false,
      interview
    });
  } catch (error) {
    next(error);
  }
};

// @desc    End interview early or conclude
// @route   POST /api/interviews/:id/end
// @access  Private
const endInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview session not found.' });
    }

    interview.status = 'completed';
    interview.endedAt = new Date();
    await interview.save();

    const report = await createReportForInterview(interview, req.user);

    res.json({
      success: true,
      message: 'Interview completed and evaluation report generated.',
      interview,
      reportId: report._id
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all interviews for current user
// @route   GET /api/interviews
// @access  Private
const getInterviews = async (req, res, next) => {
  try {
    const interviews = await Interview.find({ userId: req.user._id })
      .populate('resumeId', 'originalName aiAnalysis')
      .sort({ startedAt: -1 });

    res.json({
      success: true,
      count: interviews.length,
      interviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single interview details
// @route   GET /api/interviews/:id
// @access  Private
const getInterviewById = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate('resumeId', 'originalName parsedData aiAnalysis');

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found.' });
    }

    res.json({
      success: true,
      interview
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete interview and related report
// @route   DELETE /api/interviews/:id
// @access  Private
const deleteInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found.' });
    }

    await InterviewReport.findOneAndDelete({ interviewId: interview._id });

    res.json({
      success: true,
      message: 'Interview session and related report removed.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startInterview,
  submitAnswer,
  getNextQuestion,
  endInterview,
  getInterviews,
  getInterviewById,
  deleteInterview,
  createReportForInterview
};
