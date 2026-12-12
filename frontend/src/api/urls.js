import apiClient from './client';

export const urlsApi = {
  async listMyUrls() {
    const { data } = await apiClient.get('/api/v1/urls/my');
    return data;
  },

  async createShortUrl(originalUrl) {
    const { data } = await apiClient.post('/api/v1/urls', { original_url: originalUrl });
    return data;
  },

  async deleteUrl(shortCode) {
    const { data } = await apiClient.delete(`/api/v1/urls/${encodeURIComponent(shortCode)}`);
    return data;
  },
};
