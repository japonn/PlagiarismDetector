import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },

  // Upload file
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get all submissions
  getSubmissions: async () => {
    const response = await api.get('/submissions');
    return response.data;
  },

  // Get specific submission
  getSubmission: async (id) => {
    const response = await api.get(`/submissions/${id}`);
    return response.data;
  },

  // Compare files
  compareFiles: async (sourceId, targetId) => {
    const response = await api.post('/compare', {
      source_id: sourceId,
      target_id: targetId,
    });
    return response.data;
  },

  // Compare with all files in database
  compareWithAll: async (fileId, weights = null) => {
    const response = await api.post(`/compare-with-all/${fileId}`, {
      weights: weights
    });
    return response.data;
  },

  // Get file content for side-by-side comparison
  getFileContent: async (fileId) => {
    const response = await api.get(`/get-file-content/${fileId}`);
    return response.data;
  },
};

export default apiService;
