import api from './api';

export const userService = {
  getAll: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  getCommanders: async () => {
    const response = await api.get('/users/commanders');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  create: async (userData) => {
    const response = await api.post('/auth/register', userData);
    // The register endpoint returns { message, user }, so we return the user
    return response.data.user || response.data;
  }
};

