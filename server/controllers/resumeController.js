const Resume = require('../models/Resume');
const { parseAndAnalyzeResume } = require('../services/resumeParserService');
const { analyzeResume } = require('../services/aiService');

// @desc    Upload and analyze resume PDF
// @route   POST /api/resumes/upload
// @access  Private
const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No PDF file was uploaded. Please attach a resume PDF.'
      });
    }

    const { originalname, buffer, size, mimetype } = req.file;

    // Process PDF and perform AI analysis
    const { extractedText, parsedData, aiAnalysis } = await parseAndAnalyzeResume(buffer, originalname);

    const resume = await Resume.create({
      userId: req.user._id,
      filename: `resume_${Date.now()}_${originalname}`,
      originalName: originalname,
      mimeType: mimetype,
      fileSize: size,
      extractedText,
      parsedData,
      aiAnalysis,
      status: 'analyzed'
    });

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and analyzed successfully.',
      resume
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all resumes for the authenticated user
// @route   GET /api/resumes
// @access  Private
const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id })
      .select('-extractedText')
      .sort({ uploadTimestamp: -1 });

    res.json({
      success: true,
      count: resumes.length,
      resumes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single resume by ID
// @route   GET /api/resumes/:id
// @access  Private
const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found or you do not have permission to view it.'
      });
    }

    res.json({
      success: true,
      resume
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Re-run AI analysis on existing resume
// @route   POST /api/resumes/:id/analyze
// @access  Private
const analyzeResumeAgain = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found.'
      });
    }

    const aiResult = await analyzeResume(resume.extractedText);

    resume.parsedData = aiResult.parsedData || resume.parsedData;
    resume.aiAnalysis = aiResult.aiAnalysis || resume.aiAnalysis;
    resume.status = 'analyzed';
    await resume.save();

    res.json({
      success: true,
      message: 'Resume re-analyzed successfully.',
      resume
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete resume
// @route   DELETE /api/resumes/:id
// @access  Private
const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found.'
      });
    }

    res.json({
      success: true,
      message: 'Resume removed successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadResume,
  getResumes,
  getResumeById,
  analyzeResumeAgain,
  deleteResume
};
