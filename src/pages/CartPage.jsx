import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { tableApi } from '../api/tableApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { EmptyState, ListSkeleton } from '../components/ui/StateViews';
import { formatCurrency } from '../utils/format';

export default function CartPage() {
  const { user } = useAuth();
  const { cart, loading, updateQuantity, removeItem, clearCart, refreshCart } = useCart();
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
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <ListSkeleton rows={4} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#1C1917]">Giỏ hàng của bạn</h1>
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
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-[#1C1917]">{item.drinkName}</h2>
                  <p className="text-sm text-[#57534E]">
                    Size {item.sizeName} • Đá {item.iceLevel} • Đường {item.sugarLevel}
                  </p>
                  {item.toppings?.length > 0 && (
                    <p className="text-xs text-[#92400E]">
                      Topping: {item.toppings.map((t) => t.toppingName).join(', ')}
                    </p>
                  )}
                  <p className="text-sm font-semibold text-[#1C1917] tabular-nums">
                    {formatCurrency(item.lineTotal)}
                  </p>
                </div>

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
              </div>
            ))}
          </div>

          {/* Checkout Panel */}
          <form
            onSubmit={handleCheckout}
            className="h-fit rounded-2xl border border-stone-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-[#1C1917]">Thông tin đặt món</h2>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="orderType" className="block text-sm font-medium text-[#1C1917]">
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
                  <label htmlFor="tableId" className="block text-sm font-medium text-[#1C1917]">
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
                    <label htmlFor="receiverName" className="block text-sm font-medium text-[#1C1917]">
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
                    <label htmlFor="receiverPhone" className="block text-sm font-medium text-[#1C1917]">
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
                    <label htmlFor="shippingAddress" className="block text-sm font-medium text-[#1C1917]">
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
                <label htmlFor="paymentMethod" className="block text-sm font-medium text-[#1C1917]">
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
                <label htmlFor="orderNote" className="block text-sm font-medium text-[#1C1917]">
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

              <div className="border-t border-stone-200 pt-4">
                <div className="flex items-center justify-between text-base font-bold text-[#1C1917]">
                  <span>Tổng cộng</span>
                  <span className="text-lg text-[#92400E] tabular-nums">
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
                className="min-h-[44px] w-full cursor-pointer rounded-xl bg-[#92400E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#78350F] disabled:opacity-50"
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
