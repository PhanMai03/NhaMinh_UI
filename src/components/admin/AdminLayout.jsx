import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ClipboardList,
  Coffee,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Store,
  Image,
  TicketPercent,
  UtensilsCrossed,
  MessageCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const nav = [
  { id: 'dashboard', label: 'Thống kê & Lời/Lỗ', Icon: LayoutDashboard, adminOnly: true },
  { id: 'orders', label: 'Quản lý Đơn hàng', Icon: ClipboardList, adminOnly: false },
  { id: 'products', label: 'Quản lý Thực đơn', Icon: Coffee, adminOnly: true },
  { id: 'tables', label: 'Quản lý Bàn', Icon: UtensilsCrossed, adminOnly: false },
  { id: 'expenses', label: 'Nhập hàng & Chi phí', Icon: Receipt, adminOnly: true },
  { id: 'banners', label: 'Quản lý Banner', Icon: Image, adminOnly: true },
  { id: 'vouchers', label: 'Quản lý Voucher', Icon: TicketPercent, adminOnly: true },
  { id: 'messages', label: 'Tin nhắn khách hàng', Icon: MessageCircle, adminOnly: false },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const { user, isAdmin, logout } = useAuth();
  const visibleNav = nav.filter((item) => !item.adminOnly || isAdmin);

  useEffect(() => {
    const onToast = (event) => {
      setToast(event.detail);
      window.setTimeout(() => setToast(null), 3200);
    };
    window.addEventListener('nhaminh:toast', onToast);
    return () => window.removeEventListener('nhaminh:toast', onToast);
  }, []);

  return (
    <div className="min-h-dvh bg-[#F8F4EF] text-stone-900">
      <button
        className="fixed left-4 top-4 z-40 rounded-2xl bg-[#6F4E37] p-3 text-white shadow-lg lg:hidden"
        onClick={() => setOpen(true)}
        aria-label="Mở menu"
      >
        <Menu size={20} />
      </button>
      {open && (
        <button
          className="fixed inset-0 z-40 bg-stone-900/30 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Đóng menu"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#E8DED3] bg-[#FFFCF9] p-5 shadow-[8px_0_30px_rgba(62,39,35,0.05)] transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between">
          <Link
            to={isAdmin ? '/admin/dashboard' : '/admin/orders'}
            className="flex items-center gap-3 text-lg font-black text-[#6F4E37]"
          >
            <span className="rounded-2xl bg-[#6F4E37] p-2.5 text-white shadow-md">
              <Coffee size={20} />
            </span>
            {isAdmin ? 'Nhà Mình Admin' : 'Nhà Mình Staff'}
          </Link>
          <button
            className="rounded-xl p-2 text-stone-500 hover:bg-[#F3ECE1] lg:hidden"
            onClick={() => setOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-10 space-y-1">
          {visibleNav.map(({ id, label, Icon }) => (
            <NavLink
              key={id}
              to={`/admin/${id}`}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-bold transition ${
                  isActive
                    ? 'bg-[#6F4E37] text-white shadow-md'
                    : 'text-stone-600 hover:bg-[#F3ECE1] hover:text-[#6F4E37]'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </div>

        <div className="mt-auto space-y-3 border-t border-stone-100 pt-4">
          <div className="px-3 text-xs text-stone-500">
            Xin chào, <b className="text-stone-700">{user?.fullName || user?.name || 'Admin'}</b>
          </div>
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-stone-600 hover:bg-[#FAF7F2]"
          >
            <Store size={18} />
            Về trang khách
          </Link>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut size={18} />
            Đăng xuất
          </button>
        </div>
      </aside>
      <main className="min-h-dvh lg:pl-72">
        <div className="mx-auto max-w-[1600px] p-4 pt-20 sm:p-6 lg:p-10 lg:pt-10">
          <Outlet />
        </div>
      </main>
      {toast && (
        <div
          role="status"
          className={`fixed right-4 top-4 z-[80] rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
