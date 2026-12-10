export function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

export const ORDER_STATUS_META = {
  Pending: { label: 'Chờ xác nhận', tone: 'bg-amber-50 text-amber-800 border-amber-200' },
  Preparing: { label: 'Đang pha chế', tone: 'bg-blue-50 text-blue-800 border-blue-200' },
  Ready: { label: 'Sẵn sàng phục vụ', tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  Completed: { label: 'Hoàn tất', tone: 'bg-stone-100 text-stone-700 border-stone-200' },
  Cancelled: { label: 'Đã hủy', tone: 'bg-red-50 text-red-700 border-red-200' },
};

export const ORDER_TYPE_LABELS = {
  DineIn: 'Tại quán',
  TakeAway: 'Mang đi',
  Delivery: 'Giao hàng',
};
