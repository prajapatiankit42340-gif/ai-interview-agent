const mongoose = require('mongoose');
const { isMemoryActive } = require('../config/db');
const { createMemoryModel } = require('../config/memoryDb');

const detailedAnswerSchema = new mongoose.Schema({
  questionNumber: { type: Number, required: true },
  question: { type: String, required: true },
  userAnswer: { type: String, default: '' },
  score: { type: Number, default: 0 },
  evaluation: { type: String, default: '' },
  missingConcepts: [{ type: String }],
  incorrectInformation: [{ type: String }],
  idealAnswer: { type: String, default: '' },
  improvementTip: { type: String, default: '' }
}, { _id: false });

const roadmapDaySchema = new mongoose.Schema({
  day: { type: Number, required: true },
  topic: { type: String, required: true },
  learningObjective: { type: String, required: true },
  recommendedPractice: { type: String, required: true },
  questionsToPractice: [{ type: String }],
  estimatedTime: { type: String, default: '1-2 hours' }
}, { _id: false });

const reportSchema = new mongoose.Schema({
  interviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
    required: true,
    unique: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  resumeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    default: null
  },
  overallScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  performanceVerdict: {
    type: String,
    enum: ['Excellent', 'Strong', 'Good', 'Average', 'Needs Improvement'],
    required: true
  },
  scoreBreakdown: {
    technicalScore: { type: Number, default: 0 },
    communicationScore: { type: Number, default: 0 },
    problemSolvingScore: { type: Number, default: 0 },
    resumeKnowledgeScore: { type: Number, default: 0 },
    projectExplanationScore: { type: Number, default: 0 },
    answerQualityScore: { type: Number, default: 0 },
    interviewCompletion: { type: Number, default: 100 }
  },
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  detailedAnswerAnalysis: [detailedAnswerSchema],
  personalizedFeedback: {
    howToAnswerMoreClearly: { type: String, default: '' },
    howToImproveTechnicalExplanations: { type: String, default: '' },
    howToImproveProjectExplanation: { type: String, default: '' },
    howToImproveConfidence: { type: String, default: '' },
    howToImproveInterviewCommunication: { type: String, default: '' },
    whatToStudyNext: [{ type: String }]
  },
  preparationRoadmap: [roadmapDaySchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const RealReportModel = mongoose.models.InterviewReport || mongoose.model('InterviewReport', reportSchema);
const memoryReportModel = createMemoryModel('interviewreports', RealReportModel);

module.exports = new Proxy(RealReportModel, {
  get(target, prop) {
    if (isMemoryActive()) {
      return memoryReportModel[prop] !== undefined ? memoryReportModel[prop] : target[prop];
    }
    return target[prop];
  }
});
