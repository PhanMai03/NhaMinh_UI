import { useCallback, useEffect, useState } from 'react';
import { Receipt } from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import { EmptyState, ErrorState, ListSkeleton } from '../ui/StateViews';
import { formatCurrency, formatDateTime, ORDER_STATUS_META, ORDER_TYPE_LABELS } from '../../utils/format';

const STATUS_OPTIONS = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

export default function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await orderApi.listAll(statusFilter);
      setOrders(data);
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tải danh sách đơn hàng.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (order, nextStatus, nextPaymentStatus) => {
    setSavingId(order.id);
    try {
      await orderApi.updateStatus(order.id, {
        status: nextStatus,
        paymentStatus: nextPaymentStatus,
      });
      await loadOrders();
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể cập nhật trạng thái đơn.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#1C1917]">Quản lý đơn hàng</h2>
        <div className="flex items-center gap-2">
          <label htmlFor="admin-order-filter" className="text-sm font-medium text-[#57534E]">
            Trạng thái:
          </label>
          <select
            id="admin-order-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[40px] rounded-xl border border-stone-200 bg-white px-3 text-sm"
          >
            <option value="">Tất cả</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {ORDER_STATUS_META[st]?.label || st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : orders.length === 0 ? (
        <EmptyState icon={Receipt} title="Chưa có đơn hàng nào" description="Đơn hàng mới sẽ hiển thị tại đây." />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status] || { label: order.status, tone: 'bg-stone-100 text-stone-700' };
            return (
              <div key={order.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                  <div>
                    <span className="font-bold text-[#1C1917]">{order.orderCode}</span>
                    <span className="ml-2 text-xs text-[#57534E]">
                      {formatDateTime(order.orderDate)} • {ORDER_TYPE_LABELS[order.orderType] || order.orderType}
                      {order.tableName ? ` (${order.tableName})` : ''}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.tone}`}>
                      {meta.label}
                    </span>
                    <select
                      aria-label={`Đổi trạng thái đơn ${order.orderCode}`}
                      disabled={savingId === order.id}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order, e.target.value, order.paymentStatus)}
                      className="min-h-[38px] rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-medium"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st]?.label || st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={savingId === order.id}
                      onClick={() =>
                        handleStatusChange(
                          order,
                          order.status,
                          order.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid'
                        )
                      }
                      className={`min-h-[38px] cursor-pointer rounded-lg border px-2.5 text-xs font-semibold ${
                        order.paymentStatus === 'Paid'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {order.paymentStatus === 'Paid' ? 'Đã thu tiền' : 'Chưa thu tiền'}
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-end justify-between gap-4 text-sm">
                  <div className="space-y-1">
                    {order.items.map((item) => (
                      <p key={item.id} className="text-[#1C1917]">
                        <span className="font-semibold">{item.quantity}x</span> {item.drinkNameSnapshot} (Size {item.sizeName}, Đá {item.iceLevel}, Đường {item.sugarLevel})
                        {item.toppings?.length > 0 && (
                          <span className="text-xs text-[#92400E]">
                            {' '}
                            + {item.toppings.map((t) => t.toppingNameSnapshot).join(', ')}
                          </span>
                        )}
                      </p>
                    ))}
                    {order.note && <p className="text-xs text-[#57534E]">Ghi chú: {order.note}</p>}
                  </div>
                  <p className="text-base font-extrabold text-[#92400E] tabular-nums">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
