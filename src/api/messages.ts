import apiClient from './client';
import { Conversation, Message } from '../types';

export const messagesApi = {
  getConversations: async (): Promise<Conversation[]> => {
    const response = await apiClient.get<Conversation[]>('/conversations');
    return response.data;
  },

  createConversation: async (userId: string): Promise<Conversation> => {
    const response = await apiClient.post<Conversation>(`/conversations/${userId}`);
    return response.data;
  },

  getMessages: async (conversationId: string, page = 1): Promise<Message[]> => {
    const response = await apiClient.get<Message[]>(
      `/conversations/${conversationId}/messages?page=${page}`
    );
    return response.data;
  },

  sendMessage: async (conversationId: string, text: string): Promise<Message> => {
    const response = await apiClient.post<Message>(`/conversations/${conversationId}/messages`, {
      text,
    });
    return response.data;
  },
};
