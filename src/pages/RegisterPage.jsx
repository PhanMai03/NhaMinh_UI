import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/ui/BrandLogo';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        phoneNumber: form.phoneNumber.trim() || null,
        address: form.address.trim() || null,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || 'Đăng ký thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="lg" showText={false} />
          <h1 className="mt-4 text-2xl font-extrabold text-[#1C1917]">Tạo tài khoản mới</h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Tham gia Nhà Mình để đặt đồ uống nhanh chóng hơn.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-[#1C1917]">
              Họ và tên <span className="text-red-600">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              value={form.fullName}
              onChange={handleChange('fullName')}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3.5 text-base focus:border-[#92400E] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-[#1C1917]">
              Email <span className="text-red-600">*</span>
            </label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={handleChange('email')}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3.5 text-base focus:border-[#92400E] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-[#1C1917]">
              Mật khẩu (tối thiểu 6 ký tự) <span className="text-red-600">*</span>
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange('password')}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3.5 text-base focus:border-[#92400E] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-sm font-medium text-[#1C1917]">
              Số điện thoại
            </label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              value={form.phoneNumber}
              onChange={handleChange('phoneNumber')}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3.5 text-base focus:border-[#92400E] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="reg-address" className="block text-sm font-medium text-[#1C1917]">
              Địa chỉ giao hàng mặc định
            </label>
            <input
              id="reg-address"
              type="text"
              autoComplete="street-address"
              value={form.address}
              onChange={handleChange('address')}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3.5 text-base focus:border-[#92400E] focus:outline-none sm:text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] w-full cursor-pointer rounded-xl bg-[#92400E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#78350F] disabled:opacity-50"
          >
            {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#57534E]">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-semibold text-[#92400E] hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
