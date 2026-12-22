import { UserRound } from 'lucide-react';

function initials(name, fallback) {
  const value = String(name || fallback || '?').trim();
  return value.split(/\s+/).slice(-2).map((part) => part[0]).join('').toUpperCase() || '?';
}

export default function ChatMessageBubble({ message, mine, fallbackName }) {
  const senderName = message?.senderName || fallbackName || (mine ? 'Bạn' : 'Nhân viên hỗ trợ');
  const avatarUrl = message?.senderAvatarUrl || message?.avatarUrl;
  const content = message?.content ?? message?.text ?? message?.message ?? '';
  const sentAt = message?.sentAt ? new Date(message.sentAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';

  return <div className={`flex items-end gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
    <div className={`flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-[11px] font-black ${mine ? 'bg-[#D99A63] text-white' : 'bg-[#E8DED3] text-[#6F4E37]'}`} title={senderName}>
      {avatarUrl ? <img src={avatarUrl} alt={senderName} className="h-full w-full object-cover" /> : <>{initials(senderName, mine ? 'Bạn' : 'NV') || <UserRound size={15} />}</>}
    </div>
    <div className={`max-w-[82%] ${mine ? 'items-end text-right' : 'items-start'}`}>
      <p className="mb-1 px-1 text-[10px] font-bold text-stone-400">{mine ? 'Bạn' : senderName}</p>
      <div className={`rounded-2xl px-3 py-2 text-sm ${mine ? 'rounded-br-md bg-[#6F4E37] text-white' : 'rounded-bl-md bg-white text-stone-700 shadow-sm'}`}>
        {typeof content === 'string' ? content : JSON.stringify(content)}
      </div>
      {sentAt && <p className="mt-1 px-1 text-[10px] text-stone-400">{sentAt}</p>}
    </div>
  </div>;
}
