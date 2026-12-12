import apiClient from './client';

export const tasksApi = {
  async submitDemoTask(message) {
    const { data } = await apiClient.post('/api/v1/tasks/demo', { message });
    return data;
  },

  async submitAnalyticsReport(analyticsData) {
    const { data } = await apiClient.post('/api/v1/tasks/analytics', {
      analytics_data: analyticsData,
    });
    return data;
  },

  async getTaskStatus(taskId) {
    const { data } = await apiClient.get(`/api/v1/tasks/${encodeURIComponent(taskId)}`);
    return data;
  },

  async getHealth() {
    const { data } = await apiClient.get('/health');
    return data;
  },
};
