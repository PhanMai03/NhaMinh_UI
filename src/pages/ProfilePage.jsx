import { Mail, MapPin, Phone, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-4 border-b border-stone-100 pb-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#92400E]">
            <User className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#1C1917]">{user.fullName}</h1>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-0.5 text-xs font-semibold text-[#57534E]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#92400E]" aria-hidden="true" />
              Vai trò: {user.role}
            </span>
          </div>
        </div>

        <dl className="mt-6 space-y-4 text-sm">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-[#92400E]" aria-hidden="true" />
            <dt className="w-32 font-medium text-[#57534E]">Email</dt>
            <dd className="font-semibold text-[#1C1917]">{user.email}</dd>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-[#92400E]" aria-hidden="true" />
            <dt className="w-32 font-medium text-[#57534E]">Số điện thoại</dt>
            <dd className="font-semibold text-[#1C1917]">{user.phoneNumber || 'Chưa cập nhật'}</dd>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-4 w-4 text-[#92400E]" aria-hidden="true" />
            <dt className="w-32 font-medium text-[#57534E]">Địa chỉ</dt>
            <dd className="font-semibold text-[#1C1917]">{user.address || 'Chưa cập nhật'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
