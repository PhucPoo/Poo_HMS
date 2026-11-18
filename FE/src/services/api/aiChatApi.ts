import apiClient from './apiClient';

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiChatResponse {
  success: boolean;
  message: string;
  reply: string | null;
  conversationId: number;
  totalTokens: number;
  tokenLimitReached: boolean;
}

export interface AiChatConversation {
  conversationId: number;
  title: string;
  totalTokens: number;
  tokenLimitReached: boolean;
  updatedAt: string;
}

export interface AiChatConversationDetail extends AiChatConversation {
  messages: AiChatMessage[];
}

export const aiChatApi = {
  getConversations: () =>
    apiClient.get<AiChatConversation[]>('/ai-chat/conversations'),
  getSuggestions: () => apiClient.get<string[]>('/ai-chat/suggestions'),
  getConversation: (conversationId: number) =>
    apiClient.get<AiChatConversationDetail>(`/ai-chat/conversations/${conversationId}`),
  deleteConversation: (conversationId: number) =>
    apiClient.delete(`/ai-chat/conversations/${conversationId}`),
  sendMessage: (conversationId: number | null, content: string) =>
    apiClient.post<AiChatResponse>('/ai-chat/message', { conversationId, content }),
};
