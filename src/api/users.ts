import apiClient from './client';
import { User } from '../types';

export const usersApi = {
  getProfile: async (username: string): Promise<User> => {
    const response = await apiClient.get<User>(`/users/${username}`);
    return response.data;
  },

  updateProfile: async (data: FormData): Promise<User> => {
    const response = await apiClient.put<User>('/users/profile', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  followUser: async (id: string): Promise<void> => {
    await apiClient.post(`/users/${id}/follow`);
  },

  unfollowUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}/follow`);
  },

  getFollowers: async (id: string): Promise<User[]> => {
    const response = await apiClient.get<User[]>(`/users/${id}/followers`);
    return response.data;
  },

  getFollowing: async (id: string): Promise<User[]> => {
    const response = await apiClient.get<User[]>(`/users/${id}/following`);
    return response.data;
  },

  searchUsers: async (q: string): Promise<User[]> => {
    const response = await apiClient.get<User[]>(`/users/search?q=${encodeURIComponent(q)}`);
    return response.data;
  },

  getUserPosts: async (id: string, page = 1): Promise<import('../types').Post[]> => {
    const response = await apiClient.get(`/users/${id}/posts?page=${page}`);
    return response.data;
  },
};
