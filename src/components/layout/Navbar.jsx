import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Coffee,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Receipt,
  ShoppingBag,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import BrandLogo from '../ui/BrandLogo';

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition min-h-[44px] ${
    isActive
      ? 'bg-[#F3ECE1] text-[#6F4E37] font-semibold'
      : 'text-[#57534E] hover:bg-[#F7F1E9] hover:text-[#2C1E16]'
  }`;

export default function Navbar() {
  const { user, isAuthenticated, isStaffOrAdmin, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF8F5]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
        <Link
          to="/"
          onClick={() => {
            setMobileOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex cursor-pointer items-center rounded-xl py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92400E]"
        >
          <BrandLogo size="md" showText />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Điều hướng chính">
          <NavLink to="/" end className={navLinkClass}>
            <Coffee className="h-4 w-4" aria-hidden="true" />
            Thực đơn
          </NavLink>
          <NavLink to="/tables" className={navLinkClass}>
            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
            Bàn tại quán
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/orders" className={navLinkClass}>
              <Receipt className="h-4 w-4" aria-hidden="true" />
              Đơn hàng
            </NavLink>
          )}
          {isStaffOrAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Quản lý
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/cart"
            aria-label={`Giỏ hàng (${cart.totalQuantity} món)`}
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium text-[#1C1917] transition hover:border-[#92400E]/40 hover:bg-[#FEF3C7]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92400E]"
          >
            <ShoppingBag className="h-4 w-4 text-[#92400E]" aria-hidden="true" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {cart.totalQuantity > 0 && (
              <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#92400E] px-1.5 py-0.5 text-xs font-semibold text-white tabular-nums">
                {cart.totalQuantity}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-1.5 md:flex">
              <Link
                to="/profile"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#1C1917] transition hover:bg-stone-100"
              >
                <User className="h-4 w-4 text-[#92400E]" aria-hidden="true" />
                <span className="max-w-[140px] truncate">{user?.fullName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Đăng xuất"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-[#57534E] transition hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden min-h-[44px] items-center gap-2 rounded-xl bg-[#92400E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#78350F] md:inline-flex"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Đăng nhập
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-white text-[#1C1917] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <Coffee className="h-4 w-4" aria-hidden="true" />
              Thực đơn
            </NavLink>
            <NavLink to="/tables" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
              Bàn tại quán
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/orders" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <Receipt className="h-4 w-4" aria-hidden="true" />
                Đơn hàng
              </NavLink>
            )}
            {isStaffOrAdmin && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Quản lý
              </NavLink>
            )}
            <div className="my-2 border-t border-stone-200" />
            {isAuthenticated ? (
              <>
                <NavLink to="/profile" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  <User className="h-4 w-4" aria-hidden="true" />
                  {user?.fullName}
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Đăng xuất
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#92400E] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
