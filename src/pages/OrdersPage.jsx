import { useCallback, useEffect, useState } from 'react';
import { Receipt } from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { EmptyState, ErrorState, ListSkeleton } from '../components/ui/StateViews';
import { formatCurrency, formatDateTime, ORDER_STATUS_META, ORDER_TYPE_LABELS } from '../utils/format';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await orderApi.myOrders();
      setOrders(data);
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tải lịch sử đơn hàng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-[#1C1917]">Đơn hàng của tôi</h1>

      <div className="mt-6">
        {loading ? (
          <ListSkeleton rows={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchOrders} />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="Chưa có đơn hàng nào"
            description="Đơn hàng bạn đặt sẽ hiển thị tại đây để tiện theo dõi trạng thái pha chế."
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status] || {
                label: order.status,
                tone: 'bg-stone-100 text-stone-700 border-stone-200',
              };
              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-stone-200 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div>
                      <p className="text-sm font-bold text-[#1C1917]">{order.orderCode}</p>
                      <p className="text-xs text-[#57534E]">
                        {formatDateTime(order.orderDate)} • {ORDER_TYPE_LABELS[order.orderType] || order.orderType}
                        {order.tableName ? ` (${order.tableName})` : ''}
                      </p>
                    </div>
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.tone}`}>
                      {statusMeta.label}
                    </span>
                  </div>

                  <ul className="mt-3 space-y-2">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-start justify-between text-sm">
                        <div>
                          <span className="font-semibold text-[#1C1917]">
                            {item.quantity}x {item.drinkNameSnapshot}
                          </span>
                          <span className="ml-2 text-xs text-[#57534E]">
                            (Size {item.sizeName}, Đá {item.iceLevel}, Đường {item.sugarLevel})
                          </span>
                          {item.toppings?.length > 0 && (
                            <p className="text-xs text-[#92400E]">
                              + {item.toppings.map((t) => t.toppingNameSnapshot).join(', ')}
                            </p>
                          )}
                        </div>
                        <span className="font-semibold text-[#1C1917] tabular-nums">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-sm">
                    <span className="text-[#57534E]">
                      Thanh toán: {order.paymentMethod === 'Transfer' ? 'Chuyển khoản' : 'Tiền mặt'} ({order.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Chưa thanh toán'})
                    </span>
                    <span className="text-base font-extrabold text-[#92400E] tabular-nums">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
