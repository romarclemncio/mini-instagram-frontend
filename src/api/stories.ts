import apiClient from './client';
import { StoryGroup } from '../types';

export const storiesApi = {
  createStory: async (data: FormData): Promise<void> => {
    await apiClient.post('/stories', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getStories: async (): Promise<StoryGroup[]> => {
    const response = await apiClient.get<StoryGroup[]>('/stories/feed');
    return response.data;
  },

  deleteStory: async (id: string): Promise<void> => {
    await apiClient.delete(`/stories/${id}`);
  },
};
