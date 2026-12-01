import api from './api';

export const interviewService = {
  async startInterview(config) {
    return await api.post('/interviews/start', config);
  },

  async submitAnswer(interviewId, payload) {
    return await api.post(`/interviews/${interviewId}/answer`, payload);
  },

  async getNextQuestion(interviewId) {
    return await api.post(`/interviews/${interviewId}/next-question`);
  },

  async endInterview(interviewId) {
    return await api.post(`/interviews/${interviewId}/end`);
  },

  async getInterviews() {
    return await api.get('/interviews');
  },

  async getInterviewById(interviewId) {
    return await api.get(`/interviews/${interviewId}`);
  },

  async deleteInterview(interviewId) {
    return await api.delete(`/interviews/${interviewId}`);
  }
};
