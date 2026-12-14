import { Mail, MapPin, Phone, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-[2rem] border border-[#E8DED3] bg-white shadow-[0_16px_44px_rgba(62,39,35,0.08)]">
        <div className="bg-gradient-to-br from-[#3E2723] to-[#6F4E37] px-6 py-8 text-white sm:px-10">
          <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D99A63] text-white shadow-lg">
            <User className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">{user.fullName}</h1>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/90">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F2C28F]" aria-hidden="true" />
              Vai trò: {user.role}
            </span>
          </div>
          </div>
        </div>

        <dl className="grid gap-4 p-6 text-sm sm:grid-cols-2 sm:p-10">
          <div className="rounded-2xl bg-[#FAF7F2] p-4">
            <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-[#C87D4B]" aria-hidden="true" /><dt className="font-medium text-[#8C7B70]">Email</dt></div>
            <dd className="mt-2 font-bold text-[#2C1E16]">{user.email}</dd>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2] p-4">
            <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-[#C87D4B]" aria-hidden="true" /><dt className="font-medium text-[#8C7B70]">Số điện thoại</dt></div>
            <dd className="mt-2 font-bold text-[#2C1E16]">{user.phoneNumber || 'Chưa cập nhật'}</dd>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2] p-4 sm:col-span-2">
            <div className="flex items-center gap-3"><MapPin className="h-4 w-4 text-[#C87D4B]" aria-hidden="true" /><dt className="font-medium text-[#8C7B70]">Địa chỉ</dt></div>
            <dd className="mt-2 font-bold text-[#2C1E16]">{user.address || 'Chưa cập nhật'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
