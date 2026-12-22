import { useEffect, useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { chatApi } from '../api/chatApi';
import { realtimeClient } from '../api/realtimeClient';
import { useAuth } from '../context/AuthContext';
import ChatMessageBubble from '../components/chat/ChatMessageBubble';

const listOf = (value) => Array.isArray(value) ? value : value?.items || value?.data || [];
const textOf = (message) => {
  const value = message?.content ?? message?.text ?? message?.message ?? '';
  return typeof value === 'string' ? value : JSON.stringify(value);
};
const errorText = (error, fallback) => typeof error?.friendlyMessage === 'string' ? error.friendlyMessage : fallback;
const appendMessage = (current, message) => message?.id && current.some((item) => item.id === message.id) ? current : [...current, message];

export default function AdminMessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    chatApi.conversations().then((data) => {
      const items = listOf(data);
      setConversations(items);
      if (items[0]) setSelected(items[0]);
    }).catch((err) => setError(errorText(err, 'Không thể tải danh sách hội thoại.')));
  }, []);

  useEffect(() => {
    if (!selected?.id) return undefined;
    realtimeClient.joinConversation(selected.id);
    chatApi.messages(selected.id).then((data) => setMessages(listOf(data))).catch((err) => setError(errorText(err, 'Không thể tải tin nhắn.')));
    return undefined;
  }, [selected?.id]);

  useEffect(() => {
    const receive = (event) => {
      const message = event.detail;
      if (message && typeof message === 'object' && (!message.conversationId || message.conversationId === selected?.id)) setMessages((current) => appendMessage(current, message));
      if (message?.conversationId && !conversations.some((item) => item.id === message.conversationId)) {
        setConversations((current) => [message.conversation || { id: message.conversationId, title: 'Khách hàng mới' }, ...current]);
      }
    };
    window.addEventListener('nhaminh:chat-message', receive);
    return () => window.removeEventListener('nhaminh:chat-message', receive);
  }, [selected?.id, conversations]);

  const send = async (event) => {
    event.preventDefault();
    if (!draft.trim() || !selected?.id) return;
    try {
      const created = await chatApi.send(selected.id, draft.trim());
      setMessages((current) => appendMessage(current, created));
      setDraft('');
    } catch (err) { setError(errorText(err, 'Không thể gửi tin nhắn.')); }
  };

  return <div className="space-y-5">
    <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#C87D4B]">Chăm sóc khách hàng</p><h1 className="mt-1 text-3xl font-black text-[#2C1E16]">Tin nhắn</h1></div>
    {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
    <div className="grid min-h-[620px] overflow-hidden rounded-3xl border border-[#E8DED3] bg-white shadow-sm md:grid-cols-[280px_1fr]">
      <aside className="border-b border-[#E8DED3] bg-[#FAF7F2] md:border-b-0 md:border-r"><div className="border-b border-[#E8DED3] p-4 font-black">Hội thoại ({conversations.length})</div>{conversations.map((conversation) => <button type="button" key={conversation.id} onClick={() => setSelected(conversation)} className={`w-full border-b border-[#E8DED3] p-4 text-left transition ${selected?.id === conversation.id ? 'bg-white' : 'hover:bg-white/70'}`}><p className="truncate font-bold text-[#2C1E16]">{conversation.customerName || conversation.title || 'Khách hàng'}</p><p className="mt-1 truncate text-xs text-stone-500">{conversation.lastMessage ? textOf(conversation.lastMessage) : 'Mở để xem tin nhắn'}</p></button>)}{!conversations.length && <p className="p-5 text-sm text-stone-500">Chưa có hội thoại mới.</p>}</aside>
      <section className="flex min-h-[620px] flex-col"><header className="flex items-center gap-3 border-b border-[#E8DED3] p-4"><MessageCircle className="text-[#C87D4B]" /><div><p className="font-black">{selected?.customerName || selected?.title || 'Chọn một hội thoại'}</p><p className="text-xs text-emerald-600">Đồng bộ trực tiếp</p></div></header><div className="flex-1 space-y-3 overflow-y-auto bg-[#FFFCF9] p-5">{messages.map((message, index) => { const mine = message.isMine || String(message.senderId) === String(user?.id ?? user?.userId) || message.senderRole === 'Admin' || message.senderRole === 'Staff'; return <ChatMessageBubble key={message.id || index} message={{ ...message, content: textOf(message) }} mine={mine} fallbackName={mine ? 'Nhân viên' : selected?.customerName || 'Khách hàng'} />; })}</div><form onSubmit={send} className="flex gap-2 border-t border-[#E8DED3] p-4"><input disabled={!selected} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Trả lời khách hàng..." className="min-w-0 flex-1 rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-[#C87D4B]" /><button disabled={!selected} className="rounded-xl bg-[#6F4E37] p-3 text-white disabled:opacity-40" aria-label="Gửi"><Send size={17} /></button></form></section>
    </div>
  </div>;
}
