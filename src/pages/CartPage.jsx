import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Coffee, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { tableApi } from '../api/tableApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { EmptyState, ErrorState, ListSkeleton } from '../components/ui/StateViews';
import { formatCurrency } from '../utils/format';

const CART_ITEM_IMAGES = [
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=240&q=80',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=240&q=80',
  'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=240&q=80',
];

export default function CartPage() {
  const { user } = useAuth();
  const { cart, loading, error: cartError, updateQuantity, removeItem, clearCart, refreshCart } = useCart();
  const navigate = useNavigate();

  const [tables, setTables] = useState([]);
  const [orderType, setOrderType] = useState('DineIn');
  const [tableId, setTableId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [receiverName, setReceiverName] = useState(user?.fullName || '');
  const [receiverPhone, setReceiverPhone] = useState(user?.phoneNumber || '');
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    tableApi
      .list(true)
      .then((list) => {
        setTables(list.filter((t) => t.status === 'Available'));
      })
      .catch(() => {});
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await orderApi.create({
        orderType,
        tableId: orderType === 'DineIn' && tableId ? Number(tableId) : null,
        paymentMethod,
        receiverName: orderType === 'Delivery' ? receiverName : null,
        receiverPhone: orderType === 'Delivery' ? receiverPhone : null,
        shippingAddress: orderType === 'Delivery' ? shippingAddress : null,
        note: note.trim() || null,
        fromCart: true,
      });
      await refreshCart();
      navigate('/orders');
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tạo đơn hàng.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <ListSkeleton rows={4} />
      </div>
    );
  }

  if (cartError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState message={cartError} onRetry={refreshCart} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#C87D4B]">Chuẩn bị cho ly tiếp theo</p><h1 className="mt-1 text-3xl font-black text-[#2C1E16]">Giỏ hàng của bạn</h1></div>
        {cart.items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Xóa tất cả
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={ShoppingBag}
            title="Giỏ hàng đang trống"
            description="Hãy chọn những món đồ uống yêu thích từ thực đơn của Nhà Mình."
            action={
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#92400E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#78350F]"
              >
                Khám phá thực đơn
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start">
          <div className="overflow-hidden rounded-xl border border-[#E8DED3] bg-white">
            <div className="flex items-center justify-between border-b border-[#F0E7DE] px-4 py-3 sm:px-5">
              <h2 className="text-sm font-black uppercase tracking-wide text-[#6F4E37]">Món đã chọn</h2>
              <span className="text-xs text-[#8C7B70]">{cart.totalQuantity} món</span>
            </div>
            <div className="hidden grid-cols-[minmax(0,1fr)_110px_120px_90px] items-center gap-4 border-b border-[#F0E7DE] px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-[#A59487] sm:grid">
              <span>Sản phẩm</span><span>Tùy chọn</span><span>Số lượng</span><span className="text-right">Thành tiền</span>
            </div>
            {cart.items.map((item, index) => (
              <div
                key={item.id}
                className="group grid gap-4 border-b border-[#F0E7DE] p-4 transition last:border-b-0 hover:bg-[#FFFCF9] sm:grid-cols-[minmax(0,1fr)_110px_120px_90px] sm:items-center sm:gap-4 sm:px-5 sm:py-4"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F3ECE1]">
                    <img src={item.imageUrl || CART_ITEM_IMAGES[index % CART_ITEM_IMAGES.length]} alt="" className="h-full w-full object-cover transition group-hover:scale-105" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h2 className="truncate text-base font-black text-[#2C1E16]">{item.drinkName}</h2>
                    <p className="text-sm text-[#57534E]">Size {item.sizeName} • Đá {item.iceLevel} • Đường {item.sugarLevel}</p>
                    {item.toppings?.length > 0 && <p className="text-xs text-[#92400E]">Topping: {item.toppings.map((t) => t.toppingName).join(', ')}</p>}
                  </div>
                </div>

                <div className="text-xs text-[#8C7B70] sm:block">{item.toppings?.length ? `${item.toppings.length} topping` : 'Không topping'}</div>

                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                    <button
                      type="button"
                      aria-label="Giảm số lượng"
                      onClick={() =>
                        item.quantity > 1
                          ? updateQuantity(item.id, item.quantity - 1)
                          : removeItem(item.id)
                      }
                      className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-l-xl hover:bg-stone-100"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Tăng số lượng"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-r-xl hover:bg-stone-100"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-label={`Xóa ${item.drinkName}`}
                    onClick={() => removeItem(item.id)}
                    className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-[#57534E] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center justify-between sm:justify-end sm:gap-2">
                  <span className="text-sm font-black text-[#6F4E37] tabular-nums">{formatCurrency(item.lineTotal)}</span>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-[#F8F0E7] to-[#FFF9F3] px-4 py-4 sm:px-5">
              <div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#C87D4B] shadow-sm"><Coffee className="h-5 w-5" /></div><div><p className="text-sm font-bold text-[#6F4E37]">Muốn thử thêm món khác?</p><p className="text-xs text-[#8C7B70]">Khám phá thêm đồ uống được yêu thích.</p></div></div>
              <Link to="/" className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#6F4E37] hover:text-[#3E2723]">Xem menu <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </div>

          {/* Checkout Panel */}
          <form
            onSubmit={handleCheckout}
            className="cart-checkout h-fit rounded-2xl border border-[#5A382B] bg-[#3E2723] p-5 text-white shadow-[0_16px_36px_rgba(62,39,35,0.22)] lg:sticky lg:top-24"
          >
            <div className="flex items-start gap-3 border-b border-[#F0E7DE] pb-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F2C28F]"><ShoppingBag className="h-5 w-5" /></div>
              <div><h2 className="text-xl font-black text-white">Thông tin đặt món</h2><p className="mt-0.5 text-xs text-white/55">Chọn cách nhận đồ uống của bạn</p></div>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="orderType" className="block text-sm font-semibold text-[#F6EDE5]">
                  Hình thức phục vụ
                </label>
                <select
                  id="orderType"
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-[#1C1917] focus:border-[#92400E] focus:outline-none"
                >
                  <option value="DineIn">Dùng tại quán</option>
                  <option value="TakeAway">Mang đi</option>
                  <option value="Delivery">Giao hàng</option>
                </select>
              </div>

              {orderType === 'DineIn' && (
                <div>
                  <label htmlFor="tableId" className="block text-sm font-semibold text-[#F6EDE5]">
                    Chọn bàn trống
                  </label>
                  <select
                    id="tableId"
                    required
                    value={tableId}
                    onChange={(e) => setTableId(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-[#1C1917] focus:border-[#92400E] focus:outline-none"
                  >
                    <option value="">-- Chọn bàn --</option>
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.tableName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {orderType === 'Delivery' && (
                <>
                  <div>
                    <label htmlFor="receiverName" className="block text-sm font-semibold text-[#F6EDE5]">
                      Người nhận
                    </label>
                    <input
                      id="receiverName"
                      type="text"
                      required
                      value={receiverName}
                      onChange={(e) => setReceiverName(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3 text-sm focus:border-[#92400E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="receiverPhone" className="block text-sm font-semibold text-[#F6EDE5]">
                      Số điện thoại
                    </label>
                    <input
                      id="receiverPhone"
                      type="tel"
                      required
                      value={receiverPhone}
                      onChange={(e) => setReceiverPhone(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3 text-sm focus:border-[#92400E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="shippingAddress" className="block text-sm font-semibold text-[#F6EDE5]">
                      Địa chỉ giao hàng
                    </label>
                    <input
                      id="shippingAddress"
                      type="text"
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3 text-sm focus:border-[#92400E] focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="paymentMethod" className="block text-sm font-semibold text-[#F6EDE5]">
                  Thanh toán
                </label>
                <select
                  id="paymentMethod"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-[#1C1917] focus:border-[#92400E] focus:outline-none"
                >
                  <option value="Cash">Tiền mặt</option>
                  <option value="Transfer">Chuyển khoản</option>
                </select>
              </div>

              <div>
                <label htmlFor="orderNote" className="block text-sm font-semibold text-[#F6EDE5]">
                  Ghi chú
                </label>
                <textarea
                  id="orderNote"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: ít đá riêng..."
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-[#92400E] focus:outline-none"
                />
              </div>

              <div className="border-t border-white/10 pt-4">
                <div className="flex items-center justify-between text-base font-bold text-white">
                  <span>Tổng cộng</span>
                  <span className="text-xl text-[#F2C28F] tabular-nums">
                    {formatCurrency(cart.totalAmount)}
                  </span>
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[46px] w-full cursor-pointer rounded-xl bg-[#D99A63] px-5 py-3 text-sm font-black text-[#3E2723] shadow-[0_8px_18px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 hover:bg-[#F2B77E] disabled:opacity-50"
              >
                {submitting ? 'Đang gửi đơn...' : 'Xác nhận đặt món'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
