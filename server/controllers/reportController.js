const InterviewReport = require('../models/InterviewReport');
const Interview = require('../models/Interview');
const { createReportForInterview } = require('./interviewController');

// @desc    Get detailed report for an interview
// @route   GET /api/reports/:interviewId
// @access  Private
const getReportByInterviewId = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.interviewId,
      userId: req.user._id
    }).populate('resumeId', 'originalName parsedData aiAnalysis');

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found or you do not have permission to view it.'
      });
    }

    let report = await InterviewReport.findOne({
      interviewId: interview._id,
      userId: req.user._id
    }).populate('resumeId', 'originalName');

    if (!report) {
      // Generate report if missing
      report = await createReportForInterview(interview, req.user);
    }

    res.json({
      success: true,
      report,
      interview
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getReportByInterviewId };
