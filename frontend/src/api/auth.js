import apiClient from './client';

export const authApi = {
  async register(email, password) {
    const { data } = await apiClient.post('/api/v1/auth/register', { email, password });
    return data;
  },

  async login(email, password) {
    const { data } = await apiClient.post('/api/v1/auth/login', { email, password });
    return data;
  },

  async getMe() {
    const { data } = await apiClient.get('/api/v1/auth/me');
    return data;
  },
};
