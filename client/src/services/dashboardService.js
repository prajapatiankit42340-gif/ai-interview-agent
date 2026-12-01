import api from './api';

export const reportService = {
  async getReport(interviewId) {
    return await api.get(`/reports/${interviewId}`);
  }
};

export const dashboardService = {
  async getStats() {
    return await api.get('/dashboard/stats');
  },

  async getAnalytics() {
    return await api.get('/dashboard/analytics');
  }
};
