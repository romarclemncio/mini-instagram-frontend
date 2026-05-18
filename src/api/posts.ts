import apiClient from './client';
import { Post, Comment } from '../types';

export const postsApi = {
  createPost: async (data: FormData): Promise<Post> => {
    const response = await apiClient.post<Post>('/posts', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  getFeed: async (page = 1): Promise<Post[]> => {
    const response = await apiClient.get<Post[]>(`/posts/feed?page=${page}`);
    return response.data;
  },

  getPost: async (id: string): Promise<Post> => {
    const response = await apiClient.get<Post>(`/posts/${id}`);
    return response.data;
  },

  deletePost: async (id: string): Promise<void> => {
    await apiClient.delete(`/posts/${id}`);
  },

  likePost: async (id: string): Promise<{ likeCount: number }> => {
    const response = await apiClient.post<{ likeCount: number }>(`/posts/${id}/like`);
    return response.data;
  },

  unlikePost: async (id: string): Promise<{ likeCount: number }> => {
    const response = await apiClient.delete<{ likeCount: number }>(`/posts/${id}/like`);
    return response.data;
  },

  getComments: async (id: string, page = 1): Promise<Comment[]> => {
    const response = await apiClient.get<Comment[]>(`/posts/${id}/comments?page=${page}`);
    return response.data;
  },

  addComment: async (id: string, text: string): Promise<Comment> => {
    const response = await apiClient.post<Comment>(`/posts/${id}/comments`, { text });
    return response.data;
  },

  deleteComment: async (id: string): Promise<void> => {
    await apiClient.delete(`/comments/${id}`);
  },

  getExplorePosts: async (page = 1): Promise<Post[]> => {
    const response = await apiClient.get<Post[]>(`/explore?page=${page}`);
    return response.data;
  },
};
