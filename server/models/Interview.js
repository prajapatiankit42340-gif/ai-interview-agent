const mongoose = require('mongoose');
const { isMemoryActive } = require('../config/db');
const { createMemoryModel } = require('../config/memoryDb');

const evaluationSchema = new mongoose.Schema({
  technicalScore: { type: Number, min: 0, max: 10, default: 0 },
  relevanceScore: { type: Number, min: 0, max: 10, default: 0 },
  completenessScore: { type: Number, min: 0, max: 10, default: 0 },
  communicationScore: { type: Number, min: 0, max: 10, default: 0 },
  overallScore: { type: Number, min: 0, max: 10, default: 0 },
  correctConcepts: [{ type: String }],
  missingConcepts: [{ type: String }],
  mistakes: [{ type: String }],
  improvementTips: [{ type: String }],
  idealAnswer: { type: String, default: '' },
  feedback: { type: String, default: '' }
}, { _id: false });

const questionSchema = new mongoose.Schema({
  questionNumber: { type: Number, required: true },
  questionText: { type: String, required: true },
  questionType: {
    type: String,
    enum: ['technical', 'project', 'behavioral', 'follow-up', 'general'],
    default: 'technical'
  },
  relatedTopic: { type: String, default: 'General' },
  userAnswer: { type: String, default: '' },
  answeredAt: { type: Date },
  isSkipped: { type: Boolean, default: false },
  evaluation: { type: evaluationSchema, default: null }
});

const interviewSchema = new mongoose.Schema({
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
  interviewType: {
    type: String,
    required: true,
    default: 'Resume-Based Interview'
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate'
  },
  durationMinutes: {
    type: Number,
    default: 15
  },
  targetQuestionCount: {
    type: Number,
    default: 5
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'abandoned'],
    default: 'in-progress'
  },
  currentQuestionIndex: {
    type: Number,
    default: 0
  },
  overallScore: {
    type: Number,
    default: 0
  },
  questions: [questionSchema],
  startedAt: {
    type: Date,
    default: Date.now
  },
  endedAt: {
    type: Date
  }
});

const RealInterviewModel = mongoose.models.Interview || mongoose.model('Interview', interviewSchema);
const memoryInterviewModel = createMemoryModel('interviews', RealInterviewModel);

module.exports = new Proxy(RealInterviewModel, {
  get(target, prop) {
    if (isMemoryActive()) {
      return memoryInterviewModel[prop] !== undefined ? memoryInterviewModel[prop] : target[prop];
    }
    return target[prop];
  }
});
