import apiClient from './apiClient';

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiChatResponse {
  success: boolean;
  message: string;
  reply: string | null;
}

export const aiChatApi = {
  sendMessage: (messages: AiChatMessage[]) =>
    apiClient.post<AiChatResponse>('/ai-chat/message', { messages }),
};
