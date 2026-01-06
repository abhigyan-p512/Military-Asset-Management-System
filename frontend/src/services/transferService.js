import api from './api';

export const transferService = {
  create: async (data) => {
    const response = await api.post('/transfers', data);
    return response.data;
  },

  complete: async (id) => {
    const response = await api.patch(`/transfers/${id}/complete`);
    return response.data;
  },

  getAll: async (params) => {
    const response = await api.get('/transfers', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/transfers/${id}`);
    return response.data;
  }
};

