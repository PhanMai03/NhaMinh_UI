import { useEffect, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { chatApi } from '../../api/chatApi';
import { useAuth } from '../../context/AuthContext';
import { realtimeClient } from '../../api/realtimeClient';
import ChatMessageBubble from './ChatMessageBubble';

const textOf = (message) => {
  const value = message?.content ?? message?.text ?? message?.message ?? '';
  return typeof value === 'string' ? value : JSON.stringify(value);
};
const listOf = (value) => Array.isArray(value) ? value : value?.items || value?.data || [];
const errorText = (error, fallback) => typeof error?.friendlyMessage === 'string' ? error.friendlyMessage : fallback;
const appendMessage = (current, message) => message?.id && current.some((item) => item.id === message.id) ? current : [...current, message];

export default function ChatWidget() {
  const { user, isAuthenticated, isStaffOrAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !isAuthenticated || isStaffOrAdmin) return undefined;
    let cancelled = false;
    setLoading(true);
    chatApi.conversations()
      .then((data) => {
        const item = Array.isArray(data) ? data[0] : data?.items?.[0] || data;
        if (item && !cancelled) {
          setConversation(item);
          realtimeClient.joinConversation(item.id);
          return chatApi.messages(item.id);
        }
        if (!cancelled) return chatApi.startSupport();
        return null;
      })
      .then((data) => {
        if (!data || cancelled) return;
        const items = listOf(data);
        if (items.length) setMessages(items);
        else if (data?.id) {
          setConversation(data);
          realtimeClient.joinConversation(data.id);
        }
      })
      .catch((err) => !cancelled && setError(errorText(err, 'Không thể mở khung hỗ trợ.')))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [open, isAuthenticated, isStaffOrAdmin]);

  useEffect(() => {
    const receive = (event) => {
      const message = event.detail;
      if (message?.conversationId && message.conversationId !== conversation?.id) return;
      if (message && typeof message === 'object') setMessages((current) => appendMessage(current, message));
    };
    window.addEventListener('nhaminh:chat-message', receive);
    return () => window.removeEventListener('nhaminh:chat-message', receive);
  }, [conversation?.id]);

  if (!isAuthenticated || isStaffOrAdmin) return null;

  const send = async (event) => {
    event.preventDefault();
    if (!draft.trim() || !conversation?.id) return;
    const content = draft.trim();
    setDraft('');
    try {
      const created = await chatApi.send(conversation.id, content);
      setMessages((current) => appendMessage(current, created));
    } catch (err) {
      setDraft(content);
      setError(errorText(err, 'Không thể gửi tin nhắn.'));
    }
  };

  return <div className="fixed bottom-5 right-5 z-50">
    {open && <section className="mb-3 flex h-[min(560px,calc(100vh-7rem))] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-[#E8DED3] bg-[#FFFCF9] shadow-2xl">
      <header className="flex items-center justify-between bg-[#6F4E37] px-4 py-3 text-white">
        <div><p className="font-black">Hỗ trợ trực tuyến</p><p className="text-xs text-white/70">Nhân viên sẽ phản hồi sớm nhất</p></div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Đóng chat"><X size={18} /></button>
      </header>
      <div className="flex-1 space-y-2 overflow-y-auto bg-[#FAF7F2] p-3">
        {loading && <p className="text-center text-xs text-stone-500">Đang tải cuộc trò chuyện...</p>}
        {!loading && !messages.length && <p className="mt-8 text-center text-sm text-stone-500">Xin chào! Bạn cần Nhà Mình hỗ trợ gì?</p>}
        {messages.map((message, index) => {
          const mine = message.isMine || String(message.senderId) === String(user?.id ?? user?.userId);
          return <ChatMessageBubble key={message.id || index} message={{ ...message, content: textOf(message) }} mine={mine} fallbackName="Nhân viên hỗ trợ" />;
        })}
      </div>
      {error && <p className="px-3 py-1 text-xs text-red-600">{error}</p>}
      <form onSubmit={send} className="flex gap-2 border-t border-[#E8DED3] bg-white p-3">
        <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Nhập tin nhắn..." className="min-w-0 flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-[#C87D4B]" />
        <button type="submit" className="rounded-xl bg-[#6F4E37] p-2.5 text-white" aria-label="Gửi tin nhắn"><Send size={17} /></button>
      </form>
    </section>}
    <button type="button" onClick={() => setOpen((value) => !value)} className="ml-auto flex items-center gap-2 rounded-full bg-[#6F4E37] px-4 py-3 font-bold text-white shadow-lg transition hover:bg-[#563a29]" aria-label="Mở chat hỗ trợ"><MessageCircle size={20} /> <span className="hidden sm:inline">Hỗ trợ</span></button>
  </div>;
}
