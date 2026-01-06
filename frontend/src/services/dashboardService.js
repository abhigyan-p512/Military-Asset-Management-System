import api from './api';

export const dashboardService = {
  getMetrics: async (params) => {
    const response = await api.get('/dashboard/metrics', { params });
    return response.data;
  }
};

