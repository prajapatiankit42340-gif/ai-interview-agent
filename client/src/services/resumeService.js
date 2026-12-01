import api from './api';

export const resumeService = {
  async uploadResume(file, onUploadProgress) {
    const formData = new FormData();
    formData.append('resume', file);

    return await api.post('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onUploadProgress(percentCompleted);
        }
      },
    });
  },

  async getResumes() {
    return await api.get('/resumes');
  },

  async getResumeById(id) {
    return await api.get(`/resumes/${id}`);
  },

  async reanalyzeResume(id) {
    return await api.post(`/resumes/${id}/analyze`);
  },

  async deleteResume(id) {
    return await api.delete(`/resumes/${id}`);
  }
};
