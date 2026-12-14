import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/ui/BrandLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || 'Đăng nhập thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-7rem)] w-full max-w-md flex-col justify-center px-4 py-10 sm:px-6">
      <div className="rounded-[2rem] border border-[#E8DED3] bg-white p-6 shadow-[0_18px_50px_rgba(62,39,35,0.10)] sm:p-9">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="lg" showText={false} />
          <h1 className="mt-4 text-2xl font-extrabold text-[#1C1917]">Đăng nhập Nhà Mình</h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Đăng nhập để đặt món và theo dõi đơn hàng của bạn.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-[#1C1917]">
              Email <span className="text-red-600">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#E4D9CF] bg-[#FFFCF9] px-3.5 text-base text-[#1C1917] transition focus:border-[#C87D4B] focus:outline-none focus:ring-4 focus:ring-[#C87D4B]/10 sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-[#1C1917]">
              Mật khẩu <span className="text-red-600">*</span>
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-[#E4D9CF] bg-[#FFFCF9] pr-11 pl-3.5 text-base text-[#1C1917] transition focus:border-[#C87D4B] focus:outline-none focus:ring-4 focus:ring-[#C87D4B]/10 sm:text-sm"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-1 flex min-h-[40px] min-w-[40px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#57534E] hover:text-[#1C1917]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[46px] w-full cursor-pointer rounded-xl bg-[#6F4E37] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_18px_rgba(111,78,55,0.20)] transition hover:-translate-y-0.5 hover:bg-[#563A29] disabled:opacity-50"
          >
            {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#57534E]">
          Chưa có tài khoản?{' '}
          <Link to="/register" className="font-semibold text-[#92400E] hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
