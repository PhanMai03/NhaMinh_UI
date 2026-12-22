import axiosClient from './axiosClient';

export const chatApi = {
  conversations: () => axiosClient.get('/chat/conversation'),
  messages: (conversationId) => axiosClient.get(`/chat/conversation/${conversationId}/messages`),
  send: (conversationId, content) => axiosClient.post(`/chat/conversation/${conversationId}/messages`, { content }),
  startSupport: () => axiosClient.post('/chat/conversation', { type: 'Support' }),
};
