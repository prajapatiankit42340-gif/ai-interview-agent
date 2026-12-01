const mongoose = require('mongoose');
const { isMemoryActive } = require('../config/db');
const { createMemoryModel } = require('../config/memoryDb');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  mimeType: {
    type: String,
    default: 'application/pdf'
  },
  fileSize: {
    type: Number,
    required: true
  },
  extractedText: {
    type: String,
    required: true
  },
  parsedData: {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    summary: { type: String, default: '' },
    education: [
      {
        degree: { type: String, default: '' },
        field: { type: String, default: '' },
        institution: { type: String, default: '' },
        year: { type: String, default: '' },
        gpa: { type: String, default: '' }
      }
    ],
    skills: [{ type: String }],
    programmingLanguages: [{ type: String }],
    frameworks: [{ type: String }],
    technologies: [{ type: String }],
    projects: [
      {
        title: { type: String, default: '' },
        description: { type: String, default: '' },
        technologies: [{ type: String }],
        link: { type: String, default: '' },
        role: { type: String, default: '' },
        highlights: [{ type: String }]
      }
    ],
    experience: [
      {
        title: { type: String, default: '' },
        company: { type: String, default: '' },
        duration: { type: String, default: '' },
        location: { type: String, default: '' },
        responsibilities: [{ type: String }]
      }
    ],
    internships: [
      {
        title: { type: String, default: '' },
        company: { type: String, default: '' },
        duration: { type: String, default: '' },
        responsibilities: [{ type: String }]
      }
    ],
    achievements: [{ type: String }],
    certifications: [{ type: String }]
  },
  aiAnalysis: {
    overallSummary: { type: String, default: '' },
    experienceLevel: { type: String, default: 'Intermediate' },
    primaryRole: { type: String, default: 'Full Stack Developer' },
    skillHighlights: [{ type: String }],
    strengths: [{ type: String }],
    areasForInterview: [{ type: String }],
    recommendedInterviewTopics: [{ type: String }]
  },
  status: {
    type: String,
    enum: ['uploaded', 'analyzed', 'error'],
    default: 'uploaded'
  },
  uploadTimestamp: {
    type: Date,
    default: Date.now
  }
});

const RealResumeModel = mongoose.models.Resume || mongoose.model('Resume', resumeSchema);
const memoryResumeModel = createMemoryModel('resumes', RealResumeModel);

module.exports = new Proxy(RealResumeModel, {
  get(target, prop) {
    if (isMemoryActive()) {
      return memoryResumeModel[prop] !== undefined ? memoryResumeModel[prop] : target[prop];
    }
    return target[prop];
  }
});
