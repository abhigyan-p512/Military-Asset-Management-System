import api from './api';

export const expenditureService = {
  create: async (data) => {
    const response = await api.post('/expenditures', data);
    return response.data;
  },

  getAll: async (params) => {
    const response = await api.get('/expenditures', { params });
    return response.data;
  }
};

