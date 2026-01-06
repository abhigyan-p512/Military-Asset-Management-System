import api from './api';

export const baseService = {
  getAll: async () => {
    const response = await api.get('/bases');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/bases/${id}`);
    return response.data;
  },

  create: async (baseData) => {
    const response = await api.post('/bases', baseData);
    return response.data;
  },

  update: async (id, baseData) => {
    const response = await api.put(`/bases/${id}`, baseData);
    return response.data;
  },

  assignCommander: async (baseId, userId) => {
    const response = await api.post(`/bases/${baseId}/commander`, { userId });
    return response.data;
  },

  removeCommander: async (baseId, userId) => {
    const response = await api.delete(`/bases/${baseId}/commander/${userId}`);
    return response.data;
  }
};

