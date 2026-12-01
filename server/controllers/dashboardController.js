const Interview = require('../models/Interview');
const InterviewReport = require('../models/InterviewReport');
const Resume = require('../models/Resume');

// @desc    Get dashboard statistics for authenticated user
// @route   GET /api/dashboard/stats
// @access  Private
const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Fetch user's interviews and reports
    const [interviews, reports, resumes] = await Promise.all([
      Interview.find({ userId }).sort({ startedAt: -1 }).populate('resumeId', 'originalName'),
      InterviewReport.find({ userId }).sort({ createdAt: -1 }),
      Resume.find({ userId }).select('originalName parsedData aiAnalysis uploadTimestamp').sort({ uploadTimestamp: -1 })
    ]);

    const totalInterviews = interviews.length;
    const completedInterviews = interviews.filter(i => i.status === 'completed').length;

    // Average and latest scores
    const scoredReports = reports.filter(r => typeof r.overallScore === 'number');
    const averageScore = scoredReports.length > 0
      ? Math.round(scoredReports.reduce((acc, curr) => acc + curr.overallScore, 0) / scoredReports.length)
      : 0;

    const latestScore = scoredReports.length > 0 ? scoredReports[0].overallScore : 0;

    // Calculate skill frequencies and strongest/weakest skills
    const weaknessCounts = {};
    const strengthCounts = {};

    reports.forEach(report => {
      (report.weaknesses || []).forEach(w => {
        const key = w.length > 35 ? w.substring(0, 32) + '...' : w;
        weaknessCounts[key] = (weaknessCounts[key] || 0) + 1;
      });
      (report.strengths || []).forEach(s => {
        const key = s.length > 35 ? s.substring(0, 32) + '...' : s;
        strengthCounts[key] = (strengthCounts[key] || 0) + 1;
      });
    });

    const strongestSkill = Object.keys(strengthCounts).length > 0
      ? Object.entries(strengthCounts).sort((a, b) => b[1] - a[1])[0][0]
      : (resumes[0]?.parsedData?.skills?.[0] || 'Technical Fundamentals');

    const weakestSkill = Object.keys(weaknessCounts).length > 0
      ? Object.entries(weaknessCounts).sort((a, b) => b[1] - a[1])[0][0]
      : 'System Architecture & Edge Cases';

    // Recent 5 interviews with status and score
    const recentInterviews = interviews.slice(0, 5).map(item => {
      const relatedReport = reports.find(r => r.interviewId.toString() === item._id.toString());
      return {
        id: item._id,
        interviewType: item.interviewType,
        difficulty: item.difficulty,
        durationMinutes: item.durationMinutes,
        status: item.status,
        startedAt: item.startedAt,
        questionsCount: item.questions.length,
        resumeName: item.resumeId?.originalName || 'No resume',
        score: relatedReport?.overallScore ?? item.overallScore ?? 0,
        verdict: relatedReport?.performanceVerdict || (item.status === 'completed' ? 'Completed' : 'In Progress')
      };
    });

    // Score trend for recent completed interviews (chronological order)
    const scoreTrend = reports
      .slice(0, 10)
      .reverse()
      .map((r, idx) => ({
        index: idx + 1,
        date: new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: r.overallScore,
        technical: r.scoreBreakdown?.technicalScore || 0,
        communication: r.scoreBreakdown?.communicationScore || 0,
        problemSolving: r.scoreBreakdown?.problemSolvingScore || 0
      }));

    res.json({
      success: true,
      stats: {
        userName: req.user.name,
        totalInterviews,
        completedInterviews,
        averageScore,
        latestScore,
        strongestSkill,
        weakestSkill,
        totalResumes: resumes.length,
        latestResume: resumes[0] || null,
        recentInterviews,
        scoreTrend
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed analytics for charts
// @route   GET /api/dashboard/analytics
// @access  Private
const getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const reports = await InterviewReport.find({ userId }).sort({ createdAt: 1 });

    // 1. Score Progression Data
    const progressionData = reports.map((r, idx) => ({
      session: `#${idx + 1}`,
      date: new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      overallScore: r.overallScore,
      technicalScore: r.scoreBreakdown?.technicalScore || 0,
      communicationScore: r.scoreBreakdown?.communicationScore || 0,
      problemSolvingScore: r.scoreBreakdown?.problemSolvingScore || 0,
      resumeKnowledgeScore: r.scoreBreakdown?.resumeKnowledgeScore || 0
    }));

    // 2. Average Competencies Radar/Bar
    let aggregateBreakdown = {
      technical: 0,
      communication: 0,
      problemSolving: 0,
      resumeKnowledge: 0,
      projectExplanation: 0,
      answerQuality: 0
    };

    if (reports.length > 0) {
      reports.forEach(r => {
        const b = r.scoreBreakdown || {};
        aggregateBreakdown.technical += b.technicalScore || 0;
        aggregateBreakdown.communication += b.communicationScore || 0;
        aggregateBreakdown.problemSolving += b.problemSolvingScore || 0;
        aggregateBreakdown.resumeKnowledge += b.resumeKnowledgeScore || 0;
        aggregateBreakdown.projectExplanation += b.projectExplanationScore || 0;
        aggregateBreakdown.answerQuality += b.answerQualityScore || 0;
      });

      const count = reports.length;
      aggregateBreakdown = {
        technical: Math.round(aggregateBreakdown.technical / count),
        communication: Math.round(aggregateBreakdown.communication / count),
        problemSolving: Math.round(aggregateBreakdown.problemSolving / count),
        resumeKnowledge: Math.round(aggregateBreakdown.resumeKnowledge / count),
        projectExplanation: Math.round(aggregateBreakdown.projectExplanation / count),
        answerQuality: Math.round(aggregateBreakdown.answerQuality / count)
      };
    }

    const competencyData = [
      { subject: 'Technical Mastery', score: aggregateBreakdown.technical, fullMark: 100 },
      { subject: 'Communication', score: aggregateBreakdown.communication, fullMark: 100 },
      { subject: 'Problem Solving', score: aggregateBreakdown.problemSolving, fullMark: 100 },
      { subject: 'Resume Defense', score: aggregateBreakdown.resumeKnowledge, fullMark: 100 },
      { subject: 'Project Architecture', score: aggregateBreakdown.projectExplanation, fullMark: 100 },
      { subject: 'Answer Quality', score: aggregateBreakdown.answerQuality, fullMark: 100 }
    ];

    // 3. Verdict Distribution
    const verdictDistribution = {
      'Excellent': 0,
      'Strong': 0,
      'Good': 0,
      'Average': 0,
      'Needs Improvement': 0
    };

    reports.forEach(r => {
      if (verdictDistribution[r.performanceVerdict] !== undefined) {
        verdictDistribution[r.performanceVerdict]++;
      }
    });

    const verdictChartData = Object.entries(verdictDistribution)
      .filter(([_, count]) => count > 0)
      .map(([name, value]) => ({ name, value }));

    // 4. Strengths & Weaknesses Frequencies
    const weaknessFreq = {};
    const strengthFreq = {};

    reports.forEach(r => {
      (r.weaknesses || []).forEach(w => {
        const item = w.length > 40 ? w.substring(0, 37) + '...' : w;
        weaknessFreq[item] = (weaknessFreq[item] || 0) + 1;
      });
      (r.strengths || []).forEach(s => {
        const item = s.length > 40 ? s.substring(0, 37) + '...' : s;
        strengthFreq[item] = (strengthFreq[item] || 0) + 1;
      });
    });

    const topWeaknesses = Object.entries(weaknessFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic, occurrences]) => ({ topic, occurrences }));

    const topStrengths = Object.entries(strengthFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic, occurrences]) => ({ topic, occurrences }));

    res.json({
      success: true,
      analytics: {
        totalReports: reports.length,
        progressionData,
        competencyData,
        verdictChartData,
        topWeaknesses,
        topStrengths
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getAnalytics };
