import api from './api';

export const assignmentService = {
  create: async (data) => {
    const response = await api.post('/assignments', data);
    return response.data;
  },

  getAll: async (params) => {
    const response = await api.get('/assignments', { params });
    return response.data;
  },

  return: async (id) => {
    const response = await api.patch(`/assignments/${id}/return`);
    return response.data;
  }
};

