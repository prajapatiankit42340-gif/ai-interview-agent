import api from './api';

export const reportService = {
  async getReport(interviewId) {
    return await api.get(`/reports/${interviewId}`);
  }
};
