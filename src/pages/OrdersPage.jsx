import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock3, Receipt, Search } from 'lucide-react';
import { orderApi } from '../api/orderApi';
import { EmptyState, ErrorState, ListSkeleton } from '../components/ui/StateViews';
import { formatCurrency, formatDateTime, ORDER_STATUS_META, ORDER_TYPE_LABELS } from '../utils/format';

const STATUS_FILTERS = [
  { value: 'All', label: 'Tất cả' },
  { value: 'Pending', label: 'Chờ xác nhận' },
  { value: 'Preparing', label: 'Đang pha' },
  { value: 'Completed', label: 'Hoàn thành' },
  { value: 'Cancelled', label: 'Đã hủy' },
];

const ORDER_ITEM_IMAGES = [
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=240&q=80',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=240&q=80',
  'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=240&q=80',
];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [activeStatus, setActiveStatus] = useState('All');
  const [keyword, setKeyword] = useState('');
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

  const visibleOrders = orders.filter((order) => {
    const matchesStatus = activeStatus === 'All' || order.status === activeStatus;
    const normalizedKeyword = keyword.trim().toLowerCase();
    if (!normalizedKeyword) return matchesStatus;
    const matchesKeyword = [
      order.orderCode,
      order.tableName,
      ORDER_TYPE_LABELS[order.orderType],
      ...(order.items || []).map((item) => item.drinkNameSnapshot),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(normalizedKeyword);
    return matchesStatus && matchesKeyword;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#C87D4B]">Lịch sử mua hàng</p>
          <h1 className="mt-1 text-3xl font-black text-[#2C1E16]">Đơn hàng của tôi</h1>
        </div>
        <Receipt className="hidden h-10 w-10 text-[#D9B08C] sm:block" />
      </div>

      <div className="mt-7">
        <div className="overflow-x-auto border-b border-[#E8DED3] px-0 pt-1">
          <div className="flex min-w-max gap-1">
            {STATUS_FILTERS.map((filter) => {
              const count = filter.value === 'All' ? orders.length : orders.filter((order) => order.status === filter.value).length;
              const active = activeStatus === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setActiveStatus(filter.value)}
                  className={`relative inline-flex min-h-[44px] items-center gap-2 px-3 text-sm font-bold transition sm:px-4 ${
                    active ? 'text-[#6F4E37]' : 'text-[#8C7B70] hover:text-[#2C1E16]'
                  }`}
                >
                  {filter.label}
                  <span className={`rounded-full px-1.5 py-0.5 text-[11px] ${active ? 'bg-[#F3ECE1] text-[#6F4E37]' : 'bg-[#FAF7F2] text-[#A59487]'}`}>
                    {count}
                  </span>
                  {active && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#C87D4B]" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-b border-[#E8DED3] px-0 py-4">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A59487]" />
            <input
              type="search"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Tìm theo mã đơn, món hoặc bàn..."
              className="min-h-[44px] w-full rounded-xl border border-[#E4D9CF] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#C87D4B] focus:ring-4 focus:ring-[#C87D4B]/10"
            />
          </div>
        </div>

      <div className="pt-5">
        {loading ? (
          <ListSkeleton rows={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchOrders} />
        ) : visibleOrders.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title={orders.length === 0 ? 'Chưa có đơn hàng nào' : 'Không tìm thấy đơn phù hợp'}
            description={orders.length === 0 ? 'Đơn hàng bạn đặt sẽ hiển thị tại đây để tiện theo dõi trạng thái pha chế.' : 'Thử đổi trạng thái hoặc từ khóa tìm kiếm.'}
          />
        ) : (
          <div className="space-y-4">
            {visibleOrders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status] || {
                label: order.status,
                tone: 'bg-stone-100 text-stone-700 border-stone-200',
              };
              return (
                <article
                  key={order.id}
                  className="relative overflow-hidden rounded-xl border border-[#E8DED3] bg-white p-4 transition hover:border-[#D9B08C] sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E7DE] pb-3">
                    <div><p className="text-sm font-black text-[#2C1E16]">{order.orderCode}</p>
                      <p className="text-xs text-[#57534E]">
                        {formatDateTime(order.orderDate)} • {ORDER_TYPE_LABELS[order.orderType] || order.orderType}
                        {order.tableName ? ` (${order.tableName})` : ''}
                      </p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${statusMeta.tone}`}>
                      {order.status === 'Completed' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
                      {statusMeta.label}
                    </span>
                  </div>

                  <ul className="mt-2">
                    {order.items.map((item, index) => (
                      <li key={item.id} className="flex items-center justify-between gap-4 border-b border-[#F3ECE5] py-3 text-sm last:border-b-0">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#F3ECE1]">
                            {item.imageUrl || item.drinkImageUrl ? (
                              <img src={item.imageUrl || item.drinkImageUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <img src={ORDER_ITEM_IMAGES[index % ORDER_ITEM_IMAGES.length]} alt="" className="h-full w-full object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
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
                        </div>
                        <span className="font-semibold text-[#1C1917] tabular-nums">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex items-center justify-between gap-4 border-t border-stone-100 pt-4 text-sm">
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
    </div>
  );
}
