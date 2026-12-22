import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightLeft, BarChart3, Check, ChevronRight, Eye, Image as ImageIcon, Pencil, Plus, Printer, QrCode, Search, Scissors, Trash2, TrendingDown, TrendingUp, X } from 'lucide-react';
import { drinkApi } from '../api/drinkApi';
import { categoryApi } from '../api/categoryApi';
import { tableApi } from '../api/tableApi';
import { orderApi } from '../api/orderApi';
import { adminApi } from '../api/adminApi';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDateTime, ORDER_STATUS_META, ORDER_TYPE_LABELS } from '../utils/format';

const cx = (...a) => a.filter(Boolean).join(' ');
const unwrap = (x) => Array.isArray(x) ? x : x?.items || x?.data || [];
const notify = (message, type = 'success') => window.dispatchEvent(new CustomEvent('nhaminh:toast', { detail: { message, type } }));
const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const input = 'mt-1 w-full rounded-xl border border-[#E4D9CF] bg-[#FFFCF9] px-3 py-2.5 text-sm outline-none transition focus:border-[#C87D4B] focus:ring-4 focus:ring-[#C87D4B]/10';
const Button = ({ children, className = '', ...p }) => <button className={cx('inline-flex items-center justify-center gap-2 rounded-xl bg-[#6F4E37] px-4 py-2.5 text-sm font-bold text-white shadow-[0_6px_14px_rgba(111,78,55,0.16)] transition hover:-translate-y-0.5 hover:bg-[#563a29] disabled:opacity-50', className)} {...p}>{children}</button>;
function Panel({ children, className = '' }) { return <div className={cx('rounded-2xl border border-[#E8DED3] bg-white shadow-[0_6px_20px_rgba(62,39,35,0.04)]', className)}>{children}</div>; }
function Header({ title, description, action }) { return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#C87D4B]">Không gian quản trị</p><h1 className="mt-1 text-3xl font-black text-[#2C1E16]">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm text-stone-500">{description}</p>}</div>{action}</div>; }
function Feedback({ error, onRetry }) { useEffect(() => { if (error) notify(error, 'error'); }, [error]); return error ? <div className="mb-4 flex items-center justify-between rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}<button onClick={onRetry} className="font-bold underline">Thử lại</button></div> : null; }
function Modal({ title, children, onClose }) { return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#2C1E16]/55 p-4 backdrop-blur-sm"><div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#E8DED3] bg-[#FFFCF9] p-6 shadow-2xl"><div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-black text-[#2C1E16]">{title}</h2><button onClick={onClose} className="rounded-xl p-2 text-stone-500 transition hover:bg-[#F3ECE1]"><X /></button></div>{children}</div></div>; }
function Field({ label, children }) { return <label className="block text-sm font-bold text-stone-700">{label}{children}</label>; }
function Loading() { return <div className="space-y-2 p-5">{[1,2,3].map(i => <div key={i} className="h-12 animate-pulse rounded-lg bg-stone-100" />)}</div>; }

export function AdminDashboard() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState('month');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [error, setError] = useState('');
  const [tables, setTables] = useState([]);
  const [savingAction, setSavingAction] = useState(null);
  const load = useCallback(async () => {
    try {
      setError('');
      const params = fromDate || toDate
        ? { ...(fromDate ? { fromDate } : {}), ...(toDate ? { toDate } : {}) }
        : { range };
      setData(await adminApi.dashboard(params));
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể tải báo cáo.');
    }
  }, [range, fromDate, toDate]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { tableApi.list(false).then(setTables).catch(() => {}); }, []);
  const d = data || {}; const totalRevenue = Number(d.totalRevenue || 0); const totalExpense = Number(d.totalExpense || 0); const netProfit = Number(d.netProfit || 0); const paymentTotal = Number(d.cashRevenue || 0) + Number(d.transferRevenue || 0); const cashRatio = paymentTotal ? ((Number(d.cashRevenue || 0) / paymentTotal) * 100).toFixed(1) : 0; const transferRatio = paymentTotal ? ((Number(d.transferRevenue || 0) / paymentTotal) * 100).toFixed(1) : 0;
  const kpis = [['Doanh thu thực tế', totalRevenue, ''], ['Tổng chi phí', totalExpense, ''], ['Lợi nhuận thực tế (Lời/Lỗ)', netProfit, netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'], ['Tổng số đơn', d.totalOrders, ''], ['Giá trị trung bình/đơn', d.averageOrderValue, ''], ['Tiền mặt / Chuyển khoản', `${cashRatio}% / ${transferRatio}%`, '']];
  const bars = d.dailyRevenues || []; const max = Math.max(...bars.map(x => Math.max(Number(x.revenue || 0), Number(x.expense || 0))), 1);
  return <><Header title="Thống kê & Lời/Lỗ" description="Theo dõi sức khỏe vận hành của quán theo thời gian thực." /><Panel className="mb-5 flex flex-wrap items-end gap-3 p-4"><div className="flex flex-wrap gap-2">{[['today','Hôm nay'],['7days','7 ngày qua'],['month','Tháng này']].map(([v,l]) => <button key={v} onClick={() => { setFromDate(''); setToDate(''); setRange(v); }} className={cx('rounded-lg px-3 py-2 text-sm font-semibold', !fromDate && !toDate && range === v ? 'bg-[#6F4E37] text-white' : 'bg-stone-100 text-stone-600')}>{l}</button>)}</div><Field label="Từ ngày"><input type="date" className={input} value={fromDate} onChange={e => setFromDate(e.target.value)} /></Field><Field label="Đến ngày"><input type="date" className={input} value={toDate} onChange={e => setToDate(e.target.value)} /></Field></Panel><Feedback error={error} onRetry={load} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">{kpis.map(([label,value,color]) => <Panel key={label} className="p-4"><p className="text-xs font-semibold text-stone-500">{label}</p><p className={cx('mt-2 text-xl font-extrabold tabular-nums', color || 'text-[#6F4E37]')}>{label.includes('số đơn') ? (value ?? 0) : label.includes('Tiền') ? value : formatCurrency(value)}</p>{label.includes('Lợi nhuận') && <span className={cx('mt-2 inline-flex text-xs font-bold', Number(value) >= 0 ? 'text-emerald-600' : 'text-red-600')}>{Number(value) >= 0 ? 'Đang có lãi' : 'Đang lỗ'}</span>}</Panel>)}</div><div className="mt-5 grid gap-5 xl:grid-cols-3"><Panel className="p-5 xl:col-span-2"><h2 className="mb-5 font-bold">Doanh thu & Chi phí theo ngày</h2><div className="flex h-64 items-end gap-2 overflow-x-auto border-b border-stone-200 pb-1">{bars.length ? bars.map((x,i) => <div key={i} className="flex min-w-10 flex-1 items-end justify-center gap-1" title={`${x.date || ''}: ${formatCurrency(x.revenue)}`}><div className="w-3 rounded-t bg-[#6F4E37]" style={{height:`${(Number(x.revenue || 0)/max)*220}px`}} /><div className="w-3 rounded-t bg-rose-300" style={{height:`${(Number(x.expense || 0)/max)*220}px`}} /></div>) : <div className="m-auto text-sm text-stone-400">Chưa có dữ liệu trong kỳ</div>}</div><div className="mt-3 flex gap-4 text-xs text-stone-500"><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#6F4E37]" />Doanh thu</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-rose-300" />Chi phí</span></div></Panel><Panel className="p-5"><h2 className="mb-4 font-bold">Top 5 món bán chạy</h2>{(d.topProducts || []).slice(0,5).map((x,i) => <div key={i} className="flex justify-between border-b border-stone-100 py-3 text-sm"><span><b className="mr-2 text-[#6F4E37]">0{i+1}</b>{x.productName}</span><b>{x.totalQuantitySold} món</b></div>)}{!d.topProducts?.length && <p className="text-sm text-stone-400">Chưa có dữ liệu</p>}<h2 className="mb-3 mt-6 font-bold">Cơ cấu doanh thu theo danh mục</h2>{(d.categoryRevenues || []).map((x,i) => <div key={i} className="mb-2 flex justify-between text-sm"><span>{x.categoryName}</span><b>{formatCurrency(x.totalRevenue)}</b></div>)}</Panel></div></>;
}

const statuses = ['', 'Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
const orderTypeFilters = [
  ['', 'Tất cả loại đơn'],
  ['DineIn', 'Tại quán'],
  ['TakeAway', 'Mang đi'],
  ['Delivery', 'Giao hàng'],
];
export function AdminOrders() {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase();
  const canMoveOrMergeTables = ['admin', 'staff', 'server'].includes(role);
  const canProcessItems = ['admin', 'staff', 'barista', 'server'].includes(role);
  const canPrintBill = canProcessItems;
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [orderType, setOrderType] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');
  const [tables, setTables] = useState([]);
  const [savingAction, setSavingAction] = useState(null);
  const [mergeSource, setMergeSource] = useState(null);
  const [mergeCandidates, setMergeCandidates] = useState([]);
  const [itemEditor, setItemEditor] = useState(null);
  const [itemAction, setItemAction] = useState(null);
  const openDetail = async (id) => {
    setDetailLoading(true);
    setError('');
    try {
      setDetail(await orderApi.getById(id));
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể tải chi tiết đơn hàng.');
    } finally {
      setDetailLoading(false);
    }
  };
  const load = useCallback(async () => {
    try {
      setError('');
      setOrders(unwrap(await orderApi.listAll(status)));
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể tải đơn hàng.');
    }
  }, [status]);
  const loadTables = useCallback(async () => {
    try {
      setTables(unwrap(await tableApi.list(true)));
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể tải trạng thái bàn.');
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadTables(); }, [loadTables]);
  useEffect(() => {
    const onCreated = (event) => {
      const incoming = event.detail;
      if (incoming?.id) setOrders((current) => current.some((order) => order.id === incoming.id) ? current : [incoming, ...current]);
      notify(`Có đơn mới${incoming?.orderCode ? ` ${incoming.orderCode}` : ''}.`);
    };
    const onUpdated = (event) => {
      const incoming = event.detail;
      if (incoming?.id) setOrders((current) => current.map((order) => order.id === incoming.id ? { ...order, ...incoming } : order));
    };
    window.addEventListener('nhaminh:order-created', onCreated);
    window.addEventListener('nhaminh:order-updated', onUpdated);
    return () => { window.removeEventListener('nhaminh:order-created', onCreated); window.removeEventListener('nhaminh:order-updated', onUpdated); };
  }, []);

  const filteredOrders = useMemo(
    () => (orderType ? orders.filter((o) => o.orderType === orderType) : orders),
    [orders, orderType],
  );

  const next = { Pending: 'Preparing', Preparing: 'Ready', Ready: 'Completed' };
  const nextLabel = (o) => {
    if (o.status === 'Pending') return 'Nhận đơn';
    if (o.status === 'Preparing') return o.orderType === 'Delivery' ? 'Sẵn sàng giao' : 'Pha xong';
    if (o.status === 'Ready') return o.orderType === 'Delivery' ? 'Đã giao xong' : 'Hoàn tất';
    return '';
  };

  const update = async (o, s) => {
    try {
      setError('');
      await orderApi.updateStatus(o.id, { status: s, paymentStatus: o.paymentStatus });
      load();
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể cập nhật đơn.');
    }
  };

  const moveTable = async (order, tableId) => {
    if (!tableId || Number(tableId) === order.tableId) return;
    setSavingAction(`table-${order.id}`);
    try { await orderApi.moveTable(order.id, Number(tableId)); notify('Đã chuyển bàn thành công.'); await Promise.all([load(), loadTables()]); if (detail?.id === order.id) await openDetail(order.id); }
    catch (e) { setError(e.friendlyMessage || 'Không thể chuyển bàn.'); }
    finally { setSavingAction(null); }
  };

  const refreshDetail = async (orderId) => { await openDetail(orderId); await load(); };

  const saveItem = async (event) => {
    event.preventDefault();
    const { order, item, quantity, note } = itemEditor;
    setSavingAction(`item-${item.id}`);
    try { await orderApi.updateItem(order.id, item.id, { quantity: Number(quantity), note }); setItemEditor(null); notify('Đã cập nhật món.'); await refreshDetail(order.id); }
    catch (e) { setError(e.friendlyMessage || 'Không thể cập nhật món.'); }
    finally { setSavingAction(null); }
  };

  const submitItemAction = async (event) => {
    event.preventDefault();
    const { order, item, type, quantity, note } = itemAction;
    setSavingAction(`item-${item.id}`);
    try {
      if (type === 'split') await orderApi.splitItem(order.id, item.id, { quantity: Number(quantity), note });
      else await orderApi.cancelItemQuantity(order.id, item.id, Number(quantity));
      setItemAction(null); notify(type === 'split' ? 'Đã tách món.' : 'Đã hủy số lượng món.'); await refreshDetail(order.id);
    } catch (e) { setError(e.friendlyMessage || 'Không thể xử lý món.'); }
    finally { setSavingAction(null); }
  };

  const mergeOrder = async (event) => {
    event.preventDefault();
    setSavingAction(`merge-${mergeSource.id}`);
    try { await orderApi.merge(mergeSource.id, Number(mergeSource.targetOrderId)); setMergeSource(null); notify('Đã gộp đơn và giải phóng bàn cũ.'); await Promise.all([load(), loadTables()]); if (detail?.id === mergeSource.id) setDetail(null); else if (detail?.id === Number(mergeSource.targetOrderId)) await openDetail(detail.id); }
    catch (e) { setError(e.friendlyMessage || 'Không thể gộp bàn.'); }
    finally { setSavingAction(null); }
  };

  const openMerge = async (order) => {
    setError('');
    try {
      const candidates = unwrap(await orderApi.listAll());
      setMergeCandidates(candidates.filter((candidate) =>
        candidate.id !== order.id
        && candidate.orderType === 'DineIn'
        && candidate.tableId
        && !['Completed', 'Cancelled'].includes(candidate.status)
      ));
      setMergeSource({ ...order, targetOrderId: '' });
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể tải các đơn có thể gộp.');
    }
  };

  const printOrder = async (order, labels = false) => {
    const popup = window.open('', '_blank', 'width=420,height=720');
    if (!popup) {
      setError('Trình duyệt đã chặn cửa sổ in. Hãy cho phép cửa sổ bật lên rồi thử lại.');
      return;
    }
    try {
      const response = labels ? await orderApi.printCupLabels(order.id) : await orderApi.printBill(order.id);
      const data = response?.data ?? response;
      const labelItems = unwrap(data);
      const billItems = unwrap(data?.items || data?.order || data).filter((item) => item?.drinkName || item?.drinkNameSnapshot);
      const items = labels
        ? labelItems.map((item) => `<section class="label"><b>${escapeHtml(item.drinkName || item.drinkNameSnapshot)}</b><br>Size ${escapeHtml(item.sizeName)} · Đá ${escapeHtml(item.iceLevel)} · Đường ${escapeHtml(item.sugarLevel)}${item.note ? `<br>Ghi chú: ${escapeHtml(item.note)}` : ''}${item.toppings?.length ? `<br>Topping: ${item.toppings.map((topping) => escapeHtml(topping.toppingName || topping.toppingNameSnapshot || topping)).join(', ')}` : ''}</section>`).join('')
        : billItems.map((item) => `<section class="line"><b>${item.quantity}x ${escapeHtml(item.drinkName || item.drinkNameSnapshot)}</b> <span>${formatCurrency(item.lineTotal ?? item.totalPrice ?? item.unitPrice * item.quantity)}</span><br>Size ${escapeHtml(item.sizeName)} · Đá ${escapeHtml(item.iceLevel)} · Đường ${escapeHtml(item.sugarLevel)}${item.note ? `<br>Ghi chú: ${escapeHtml(item.note)}` : ''}${item.toppings?.length ? `<br>Topping: ${item.toppings.map((topping) => escapeHtml(topping.toppingName || topping.toppingNameSnapshot || topping)).join(', ')}` : ''}</section>`).join('');
      const html = `<!doctype html><html><head><meta charset="utf-8"><title>${labels ? 'Tem ly' : 'Hóa đơn'} ${escapeHtml(order.orderCode)}</title><style>body{font-family:Arial,sans-serif;margin:16px;color:#111}.bill{width:320px;max-width:100%}.line{border-bottom:1px solid #ddd;padding:8px 0}.line span{float:right}.label{box-sizing:border-box;border:1px dashed #555;padding:10px;margin:8px 0;width:280px;max-width:100%}@media print{button{display:none}}</style></head><body><main class="${labels ? '' : 'bill'}"><h2>${labels ? 'TEM LY' : 'NHÀ MÌNH COFFEE'}</h2><p>${escapeHtml(order.orderCode)} · ${new Date(labels ? Date.now() : data.orderDate).toLocaleString('vi-VN')}${!labels && data.tableName ? ` · ${escapeHtml(data.tableName)}` : ''}</p>${items}${!labels ? `<hr><p>Tạm tính: ${formatCurrency(data.subtotal)}</p><p>Giảm giá: ${formatCurrency(data.discountAmount)}</p><h3>Tổng cộng: ${formatCurrency(data.totalAmount)}</h3><p>Thanh toán: ${data.paymentMethod === 'Transfer' ? 'Chuyển khoản' : 'Tiền mặt'} · ${data.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}</p>${data.note ? `<p>Ghi chú: ${escapeHtml(data.note)}</p>` : ''}` : ''}</main><script>window.onload=()=>{window.print();window.onafterprint=()=>window.close()}</script></body></html>`;
      popup.document.write(html);
      popup.document.close();
    } catch (e) {
      popup.close();
      setError(e.friendlyMessage || 'Không thể tạo dữ liệu bản in.');
    }
  };

  const renderOrderDestination = (o) => {
    const label = ORDER_TYPE_LABELS[o.orderType] || o.orderType;
    if (o.orderType === 'DineIn') {
      return (
        <>
          <span className="inline-block rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800">{label}</span>
          <div className="mt-1 text-xs font-semibold text-stone-700">Bàn: {o.tableName || 'Chưa gán bàn'}</div>
        </>
      );
    }
    if (o.orderType === 'TakeAway') {
      return (
        <>
          <span className="inline-block rounded-full bg-stone-100 px-2 py-0.5 text-xs font-bold text-stone-700">{label}</span>
          <div className="mt-1 text-xs font-semibold text-stone-700">Mã: {o.orderCode}</div>
        </>
      );
    }
    return (
      <>
        <span className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-800">{label}</span>
        <div className="mt-1 space-y-0.5 text-xs text-stone-600">
          <div className="font-semibold text-stone-800">{o.receiverName || '—'} · {o.receiverPhone || '—'}</div>
          <div>{o.shippingAddress || '—'}</div>
        </div>
      </>
    );
  };

  const renderOrderActions = (order, compact = false) => (
    <div className={cx('flex gap-2', compact ? 'flex-wrap' : 'flex-col')}>
      <button
        type="button"
        onClick={() => openDetail(order.id)}
        className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
      >
        <Eye size={13} /> Chi tiết
      </button>
      {canMoveOrMergeTables && order.orderType === 'DineIn' && !['Completed', 'Cancelled'].includes(order.status) && (
        <>
          <select
            value={order.tableId || ''}
            onChange={(e) => moveTable(order, e.target.value)}
            disabled={savingAction === `table-${order.id}`}
            className={cx(
              'rounded-lg border border-stone-200 bg-white px-2 py-2 text-xs',
              compact && 'min-w-0 flex-1',
            )}
            aria-label={`Chuyển bàn cho ${order.orderCode}`}
          >
            <option value={order.tableId || ''}>{order.tableName || 'Chọn bàn'}</option>
            {tables.filter((table) => table.status === 'Available' || table.id === order.tableId).map((table) => (
              <option key={table.id} value={table.id}>{table.tableName}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => openMerge(order)}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#C87D4B] bg-[#FFF7ED] px-2.5 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FFEDD5]"
          >
            <ArrowRightLeft size={13} /> Gộp bàn
          </button>
        </>
      )}
      {canPrintBill && (
        <button
          type="button"
          onClick={() => printOrder(order)}
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
        >
          <Printer size={13} /> In bill
        </button>
      )}
      {next[order.status] && (
        <Button
          className={cx('px-3 py-2 text-xs', compact && 'flex-1')}
          onClick={() => update(order, next[order.status])}
        >
          {nextLabel(order)} <ChevronRight size={14} />
        </Button>
      )}
      {!['Completed', 'Cancelled'].includes(order.status) && (
        <button
          type="button"
          onClick={() => update(order, 'Cancelled')}
          className="rounded-lg px-2.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
        >
          Hủy đơn
        </button>
      )}
    </div>
  );

  return (
    <>
      <Header title="Quản lý Đơn hàng" description="Theo dõi và xử lý đơn tại quán, mang đi và giao hàng." />
      <div className="mb-3 flex flex-wrap gap-2">
        {orderTypeFilters.map(([value, label]) => (
          <button
            key={value || 'all-types'}
            onClick={() => setOrderType(value)}
            className={cx('rounded-xl border px-3.5 py-2 text-xs font-bold transition', orderType === value ? 'border-[#C87D4B] bg-[#C87D4B] text-white' : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50')}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button
            key={s || 'all-status'}
            onClick={() => setStatus(s)}
            className={cx('rounded-xl border px-4 py-2 text-sm font-semibold', status === s ? 'border-[#6F4E37] bg-[#6F4E37] text-white' : 'border-stone-200 bg-white text-stone-600')}
          >
            {s ? (ORDER_STATUS_META[s]?.label || s) : 'Tất cả'} <span className="ml-1 opacity-70">{s === status ? filteredOrders.length : ''}</span>
          </button>
        ))}
      </div>
      <Feedback error={error} onRetry={load} />
      <div className="space-y-3 sm:hidden">
        {filteredOrders.map((order) => (
          <Panel key={order.id} className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
              <div className="min-w-0">
                <p className="break-all font-bold">{order.orderCode}</p>
                <p className="mt-1 text-xs text-stone-500">
                  {formatDateTime(order.orderDate)} · {ORDER_TYPE_LABELS[order.orderType] || order.orderType}
                </p>
              </div>
              <span className={cx('rounded-full border px-2 py-1 text-xs font-semibold', ORDER_STATUS_META[order.status]?.tone)}>
                {ORDER_STATUS_META[order.status]?.label || order.status}
              </span>
            </div>
            <div className="mt-3">{renderOrderDestination(order)}</div>
            <div className="mt-3 space-y-2 border-t border-stone-100 pt-3 text-sm">
              {order.items?.map((item) => (
                <div key={item.id} className="flex justify-between gap-3">
                  <span className="min-w-0 break-words">
                    {item.quantity}x {item.drinkNameSnapshot} · {item.sizeName} · {item.sugarLevel}/{item.iceLevel}
                    {item.toppings?.length ? ` · ${item.toppings.map((topping) => topping.toppingNameSnapshot).join(', ')}` : ''}
                    {item.note && <span className="block text-xs italic text-stone-500">Ghi chú: {item.note}</span>}
                  </span>
                  <span className="shrink-0 font-semibold">{formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
              {order.note && <p className="text-xs italic text-stone-500">Ghi chú đơn: {order.note}</p>}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
              <span className="text-xs text-stone-500">
                {order.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
              </span>
              <span className="font-bold text-[#6F4E37]">{formatCurrency(order.totalAmount)}</span>
            </div>
            <div className="mt-3 border-t border-stone-100 pt-3">
              {renderOrderActions(order, true)}
            </div>
          </Panel>
        ))}
        {!filteredOrders.length && <div className="p-10 text-center text-sm text-stone-400">Chưa có đơn hàng</div>}
      </div>
      <Panel className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              {['Mã đơn', 'Loại đơn & Giao nhận', 'Chi tiết món', 'Tổng tiền', 'Thanh toán', 'Thời gian đặt', 'Trạng thái', 'Thao tác'].map((h) => (
                <th key={h} className="px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((o) => (
              <tr key={o.id} className="border-t border-stone-100 align-top">
                <td className="px-4 py-4 font-bold">{o.orderCode}</td>
                <td className="max-w-xs px-4 py-4">{renderOrderDestination(o)}</td>
                <td className="max-w-xs px-4 py-4">
                  {o.items?.map((i) => (
                    <div key={i.id}>
                      {i.quantity}x {i.drinkNameSnapshot} · {i.sizeName} · {i.sugarLevel}/{i.iceLevel}
                      {i.toppings?.length ? ` · ${i.toppings.map((t) => t.toppingNameSnapshot).join(', ')}` : ''}
                    </div>
                  ))}
                  {o.note && <div className="mt-1 text-xs italic text-stone-500">Ghi chú: {o.note}</div>}
                </td>
                <td className="px-4 py-4 font-bold text-[#6F4E37]">{formatCurrency(o.totalAmount)}</td>
                <td className="px-4 py-4">{o.paymentStatus === 'Paid' ? 'Đã trả' : 'Chưa trả'}</td>
                <td className="whitespace-nowrap px-4 py-4">{formatDateTime(o.orderDate)}</td>
                <td className="px-4 py-4">
                  <span className={cx('rounded-full border px-2 py-1 text-xs font-semibold', ORDER_STATUS_META[o.status]?.tone)}>
                    {ORDER_STATUS_META[o.status]?.label || o.status}
                  </span>
                </td>
                <td className="px-4 py-4">
                  {renderOrderActions(o)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filteredOrders.length && <div className="p-10 text-center text-sm text-stone-400">Chưa có đơn hàng</div>}
      </Panel>
      {(detailLoading || detail) && (
        <Modal title={detailLoading ? 'Đang tải chi tiết đơn...' : `Chi tiết đơn ${detail?.orderCode}`} onClose={() => setDetail(null)}>
          {detailLoading ? <Loading /> : detail && (
            <div className="space-y-4 text-sm">
              <div className="flex flex-wrap gap-2">
                {canPrintBill && <Button type="button" onClick={() => printOrder(detail)}><Printer size={15} /> In bill</Button>}
                <Button type="button" onClick={() => printOrder(detail, true)} className="bg-[#C87D4B]"><Printer size={15} /> In tem ly</Button>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E8DED3] bg-white p-4">
                <div><p className="text-xs text-stone-500">Thời gian</p><p className="font-semibold">{formatDateTime(detail.orderDate)}</p></div>
                <div><p className="text-xs text-stone-500">Loại đơn</p><p className="font-semibold">{ORDER_TYPE_LABELS[detail.orderType] || detail.orderType}{detail.tableName ? ` (${detail.tableName})` : ''}</p></div>
                <div><p className="text-xs text-stone-500">Trạng thái</p><p className="font-semibold text-[#6F4E37]">{ORDER_STATUS_META[detail.status]?.label || detail.status}</p></div>
                <div><p className="text-xs text-stone-500">Thanh toán</p><p className="font-semibold">{detail.paymentMethod === 'Transfer' ? 'Chuyển khoản' : 'Tiền mặt'} ({detail.paymentStatus === 'Paid' ? 'Đã trả' : 'Chưa trả'})</p></div>
              </div>
              {(detail.receiverName || detail.shippingAddress || detail.note) && (
                <div className="space-y-1 rounded-2xl border border-[#E8DED3] bg-white p-4">
                  {detail.receiverName && <p><b>Người nhận:</b> {detail.receiverName} · {detail.receiverPhone}</p>}
                  {detail.shippingAddress && <p><b>Địa chỉ:</b> {detail.shippingAddress}</p>}
                  {detail.note && <p><b>Ghi chú:</b> {detail.note}</p>}
                </div>
              )}
              <div className="rounded-2xl border border-[#E8DED3] bg-white p-4">
                <ul className="divide-y divide-stone-100">
                  {detail.items?.map((i) => (
                    <li key={i.id} className="flex justify-between py-2">
                      <div>
                        <p className="font-semibold">{i.quantity}x {i.drinkNameSnapshot}</p>
                        <p className="text-xs text-stone-500">Size {i.sizeName} · Đá {i.iceLevel} · Đường {i.sugarLevel}</p>
                        {i.toppings?.length > 0 && <p className="text-xs text-[#92400E]">+ {i.toppings.map((t) => t.toppingNameSnapshot).join(', ')}</p>}
                        {i.note && <p className="text-xs italic text-stone-500">Ghi chú: {i.note}</p>}
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-[#6F4E37]">{formatCurrency(i.unitPrice * i.quantity)}</span>
                        {!['Completed', 'Cancelled'].includes(detail.status) && <div className="mt-2 flex gap-1">
                          <button type="button" disabled={savingAction === `item-${i.id}`} onClick={() => setItemEditor({ order: detail, item: i, quantity: i.quantity, note: i.note || '' })} className="rounded border border-stone-200 px-2 py-1 text-[11px]">Sửa</button>
                          {canProcessItems && i.quantity > 1 && <button type="button" disabled={savingAction === `item-${i.id}`} onClick={() => setItemAction({ order: detail, item: i, type: 'split', quantity: 1, note: i.note || '' })} className="inline-flex items-center gap-1 rounded border border-amber-200 px-2 py-1 text-[11px] text-amber-700"><Scissors size={11} /> Tách</button>}
                          {canProcessItems && <button type="button" disabled={savingAction === `item-${i.id}`} onClick={() => setItemAction({ order: detail, item: i, type: 'cancel', quantity: 1 })} className="rounded border border-red-200 px-2 py-1 text-[11px] text-red-600">Hủy lẻ</button>}
                        </div>}
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-between border-t border-stone-100 pt-3 font-black">
                  <span>Tổng cộng</span>
                  <span className="text-[#6F4E37]">{formatCurrency(detail.totalAmount)}</span>
                </div>
              </div>
            </div>
          )}
        </Modal>
      )}
      {mergeSource && (
        <Modal title={`Gộp đơn ${mergeSource.orderCode}`} onClose={() => setMergeSource(null)}>
          <form onSubmit={mergeOrder} className="space-y-4">
            <p className="text-sm text-stone-600">Các món của đơn này sẽ chuyển sang đơn đích. Bàn của đơn hiện tại được giải phóng.</p>
            <Field label="Đơn đích / bàn đang phục vụ">
              <select required className={input} value={mergeSource.targetOrderId} onChange={(e) => setMergeSource({ ...mergeSource, targetOrderId: e.target.value })}>
                <option value="">Chọn đơn đích</option>
                {mergeCandidates.map((o) => <option key={o.id} value={o.id}>{o.tableName || 'Chưa gán bàn'} · {o.orderCode}</option>)}
              </select>
            </Field>
            <Button type="submit" className="w-full" disabled={savingAction === `merge-${mergeSource.id}`}><ArrowRightLeft size={16} /> Xác nhận gộp bàn</Button>
          </form>
        </Modal>
      )}
      {itemEditor && (
        <Modal title={`Sửa món · ${itemEditor.item.drinkNameSnapshot}`} onClose={() => setItemEditor(null)}>
          <form onSubmit={saveItem} className="space-y-4">
            <Field label="Số lượng"><input required min="1" max="99" type="number" className={input} value={itemEditor.quantity} onChange={(e) => setItemEditor({ ...itemEditor, quantity: e.target.value })} /></Field>
            <Field label="Ghi chú món"><textarea maxLength="500" className={input} value={itemEditor.note} onChange={(e) => setItemEditor({ ...itemEditor, note: e.target.value })} placeholder="Ít đá, không đường..." /></Field>
            <Button type="submit" className="w-full" disabled={savingAction === `item-${itemEditor.item.id}`}><Check size={16} /> Lưu thay đổi</Button>
          </form>
        </Modal>
      )}
      {itemAction && (
        <Modal title={itemAction.type === 'split' ? 'Tách dòng món' : 'Hủy lẻ món'} onClose={() => setItemAction(null)}>
          <form onSubmit={submitItemAction} className="space-y-4">
            <p className="text-sm text-stone-600">{itemAction.item.drinkNameSnapshot} · đang có {itemAction.item.quantity} món.</p>
            <Field label={itemAction.type === 'split' ? 'Số lượng tách' : 'Số lượng hủy'}><input required min="1" max={itemAction.type === 'split' ? itemAction.item.quantity - 1 : itemAction.item.quantity} type="number" className={input} value={itemAction.quantity} onChange={(e) => setItemAction({ ...itemAction, quantity: e.target.value })} /></Field>
            {itemAction.type === 'split' && <Field label="Ghi chú cho dòng mới"><textarea maxLength="500" className={input} value={itemAction.note} onChange={(e) => setItemAction({ ...itemAction, note: e.target.value })} /></Field>}
            <Button type="submit" className={cx('w-full', itemAction.type === 'cancel' && 'bg-red-700 hover:bg-red-800')} disabled={savingAction === `item-${itemAction.item.id}`}><Check size={16} /> Xác nhận</Button>
          </form>
        </Modal>
      )}
    </>
  );
}

const productInitial={name:'',categoryId:'',basePrice:'',description:'',imageUrl:'',isAvailable:true,sizes:[{sizeName:'M',extraPrice:0}]};
export function AdminProducts() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('');
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [drinkList, categoryList] = await Promise.all([
        drinkApi.list({}),
        categoryApi.list(false),
      ]);
      setItems(unwrap(drinkList));
      setCats(unwrap(categoryList));
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể tải thực đơn.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const list = items.filter(
    (item) =>
      (item.name || '').toLowerCase().includes(search.toLowerCase()) &&
      (!cat || String(item.categoryId) === cat),
  );

  const save = async (event) => {
    event.preventDefault();
    try {
      await drinkApi.save(
        {
          ...form,
          categoryId: Number(form.categoryId),
          basePrice: Number(form.basePrice),
          sizes: form.sizes.map((size) => ({
            ...size,
            extraPrice: Number(size.extraPrice || 0),
          })),
        },
        form.id,
      );
      setForm(null);
      await load();
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể lưu món.');
    }
  };

  const toggle = async (item) => {
    try {
      await drinkApi.updateAvailability(item.id, !item.isAvailable);
      await load();
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể cập nhật trạng thái.');
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Xóa món ${item.name}?`)) return;
    try {
      await drinkApi.remove(item.id);
      await load();
    } catch (e) {
      setError(e.friendlyMessage || 'Không thể xóa món.');
    }
  };

  return (
    <>
      <Header
        title="Quản lý Thực đơn"
        action={
          <Button onClick={() => setForm(productInitial)}>
            <Plus size={17} />
            Thêm món mới
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-stone-400" size={18} />
          <input
            className={cx(input, 'mt-0 pl-10')}
            placeholder="Tìm theo tên món..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <select
          className={cx(input, 'mt-0 w-auto')}
          value={cat}
          onChange={(event) => setCat(event.target.value)}
        >
          <option value="">Tất cả danh mục</option>
          {cats.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <Feedback error={error} onRetry={load} />
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-stone-50 text-xs text-stone-500">
            <tr>
              {['Ảnh', 'Tên món', 'Danh mục', 'Giá bán', 'Trạng thái', 'Hành động'].map(
                (heading) => (
                  <th key={heading} className="px-4 py-3">
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {list.map((item) => (
              <tr key={item.id} className="border-t border-stone-100">
                <td className="px-4 py-3">
                  <div className="h-12 w-12 overflow-hidden rounded-lg bg-stone-100">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <ImageIcon className="m-3 text-stone-400" size={24} />
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 font-bold">{item.name}</td>
                <td className="px-4 py-3">{item.categoryName}</td>
                <td className="px-4 py-3 font-semibold text-[#6F4E37]">
                  {formatCurrency(item.basePrice)}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggle(item)}
                    className={cx(
                      'rounded-full px-3 py-1 text-xs font-bold',
                      item.isAvailable
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-stone-100 text-stone-500',
                    )}
                  >
                    {item.isAvailable ? 'Còn món' : 'Hết món'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...item,
                        sizes: item.sizes?.length ? item.sizes : productInitial.sizes,
                      })
                    }
                    className="mr-3 text-stone-500"
                    aria-label={`Sửa ${item.name}`}
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    className="text-red-600"
                    aria-label={`Xóa ${item.name}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      {form && (
        <Modal
          title={form.id ? 'Sửa món' : 'Thêm món mới'}
          onClose={() => setForm(null)}
        >
          <form onSubmit={save} className="space-y-3">
            <Field label="Tên món *">
              <input
                required
                className={input}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </Field>
            <Field label="Danh mục *">
              <select
                required
                className={input}
                value={form.categoryId}
                onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
              >
                <option value="">Chọn danh mục</option>
                {cats.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Giá bán *">
              <input
                required
                type="number"
                className={input}
                value={form.basePrice}
                onChange={(event) => setForm({ ...form, basePrice: event.target.value })}
              />
            </Field>
            <Field label="Mô tả">
              <textarea
                className={input}
                value={form.description || ''}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </Field>
            <Field label="URL ảnh">
              <input
                type="url"
                className={input}
                value={form.imageUrl || ''}
                onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
              />
            </Field>
            <Button type="submit" className="w-full">
              <Check size={17} />
              Lưu món
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}

export function AdminTables(){const { isAdmin } = useAuth();const [items,setItems]=useState([]),[form,setForm]=useState(null),[qr,setQr]=useState(null),[error,setError]=useState('');const load=useCallback(async()=>{try{setError('');setItems(unwrap(await tableApi.list(false)))}catch(e){setError(e.friendlyMessage||'Không thể tải bàn.')}},[]);useEffect(()=>{load()},[load]);const save=async e=>{e.preventDefault();try{setError('');await tableApi.save({...form,tableName:form.tableName},form.id);setForm(null);load()}catch(e){setError(e.friendlyMessage||'Không thể lưu bàn.')}};const status=async x=>{try{setError('');await tableApi.updateStatus(x.id,x.status==='Available'?'Occupied':'Available');load()}catch(e){setError(e.friendlyMessage||'Không thể đổi trạng thái.')}};const remove=async x=>{if(!confirm(`Xóa ${x.tableName}?`))return;try{setError('');await tableApi.remove(x.id);load()}catch(e){setError(e.friendlyMessage||'Không thể xóa bàn.')}};return <><Header title="Quản lý Bàn" action={isAdmin ? <Button onClick={()=>setForm({tableName:'',status:'Available',isActive:true})}><Plus size={17}/>Thêm bàn mới</Button> : null}/><Feedback error={error} onRetry={load}/><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map(x=><Panel key={x.id} className="p-5"><div className="flex items-center justify-between"><h2 className="text-lg font-bold">{x.tableName}</h2><span className={cx('rounded-full px-2 py-1 text-xs font-bold',x.status==='Available'?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700')}>{x.status==='Available'?'Trống':'Đang phục vụ'}</span></div><div className="mt-5 flex flex-wrap gap-2"><button onClick={()=>status(x)} className="rounded-lg bg-stone-100 px-3 py-2 text-xs font-semibold">Đổi trạng thái</button><button onClick={()=>setQr(x)} className="rounded-lg bg-stone-100 p-2" title="Mã QR"><QrCode size={16}/></button>{isAdmin && <><button onClick={()=>setForm(x)} className="rounded-lg bg-stone-100 p-2"><Pencil size={16}/></button><button onClick={()=>remove(x)} className="rounded-lg bg-red-50 p-2 text-red-600"><Trash2 size={16}/></button></>}</div></Panel>)}</div>{form&&<Modal title={form.id?'Sửa bàn':'Thêm bàn mới'} onClose={()=>setForm(null)}><form onSubmit={save} className="space-y-4"><Field label="Tên bàn *"><input required className={input} value={form.tableName} onChange={e=>setForm({...form,tableName:e.target.value})}/></Field><label className="flex gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={e=>setForm({...form,isActive:e.target.checked})}/> Đang hoạt động</label><Button type="submit" className="w-full">Lưu bàn</Button></form></Modal>}{qr&&<Modal title={`QR đặt món - ${qr.tableName}`} onClose={()=>setQr(null)}><div className="text-center"><img className="mx-auto h-64 w-64" src={`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(`${window.location.origin}/?table=${qr.tableName}`)}`} alt="QR đặt món"/><p className="mt-3 break-all text-xs text-stone-500">{window.location.origin}/?table={qr.tableName}</p><a className="mt-4 inline-flex rounded-xl bg-[#6F4E37] px-4 py-2.5 text-sm font-bold text-white" download={`qr-${qr.tableName}.png`} href={`https://api.qrserver.com/v1/create-qr-code/?size=1000x1000&data=${encodeURIComponent(`${window.location.origin}/?table=${qr.tableName}`)}`}>Tải ảnh QR</a></div></Modal>}</>;}

const expenseInitial={expenseDate:new Date().toISOString().slice(0,10),category:'Ingredient',title:'',quantity:'',amount:'',note:''};
const expenseCategories=[['Ingredient','Nguyên liệu'],['Packaging','Bao bì'],['Utility','Điện/Nước/Mặt bằng'],['Salary','Lương'],['Other','Khác']];
const expenseCategoryLabel = Object.fromEntries(expenseCategories);
export function AdminExpenses(){
  const [items,setItems]=useState([]),[month,setMonth]=useState(''),[group,setGroup]=useState(''),[form,setForm]=useState(null),[error,setError]=useState('');
  const load=useCallback(async()=>{
    try{
      setError('');
      const [y,m]=month?month.split('-'):[];
      const params={...(m&&y?{month:Number(m),year:Number(y)}:{}),...(group?{category:group}:{})};
      setItems(unwrap(await adminApi.expenses(params)));
    }catch(e){setError(e.friendlyMessage||'Không thể tải chi phí.');}
  },[month,group]);
  useEffect(()=>{load()},[load]);
  const total=items.reduce((s,x)=>s+Number(x.amount||0),0);
  const openEdit=async x=>{
    try{
      setError('');
      const detail=await adminApi.getExpense(x.id);
      setForm({
        id:detail.id,
        expenseDate:detail.expenseDate?.slice(0,10)||new Date().toISOString().slice(0,10),
        category:detail.category||'Ingredient',
        title:detail.title||'',
        quantity:detail.quantity||'',
        amount:detail.amount??'',
        note:detail.note||'',
      });
    }catch(e){setError(e.friendlyMessage||'Không thể tải chi tiết khoản chi.');}
  };
  const save=async e=>{
    e.preventDefault();
    try{
      setError('');
      await adminApi.saveExpense({
        title:form.title.trim(),
        category:form.category,
        quantity:form.quantity.trim(),
        amount:Number(form.amount),
        expenseDate:form.expenseDate,
        note:form.note?.trim()||null,
      },form.id);
      setForm(null);
      load();
    }catch(e){setError(e.friendlyMessage||'Không thể lưu khoản chi.');}
  };
  const remove=async x=>{
    if(!confirm(`Xóa khoản chi ${x.title}?`))return;
    try{
      setError('');
      await adminApi.removeExpense(x.id);
      load();
    }catch(e){setError(e.friendlyMessage||'Không thể xóa khoản chi.');}
  };
  return <><Header title="Nhập hàng & Chi phí" action={<Button onClick={()=>setForm(expenseInitial)}><Plus size={17}/>Ghi khoản chi mới</Button>}/><div className="mb-5 flex flex-wrap items-end gap-3"><Field label="Tháng/năm"><input type="month" className={input} value={month} onChange={e=>setMonth(e.target.value)}/></Field><Field label="Nhóm chi phí"><select className={input} value={group} onChange={e=>setGroup(e.target.value)}><option value="">Tất cả</option>{expenseCategories.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field><Panel className="px-5 py-3"><p className="text-xs text-stone-500">Tổng đã chi</p><b className="text-xl text-[#6F4E37]">{formatCurrency(total)}</b></Panel></div><Feedback error={error} onRetry={load}/><Panel className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-stone-50 text-xs text-stone-500"><tr>{['Ngày chi','Nhóm chi phí','Tên khoản chi','Số lượng','Tổng tiền chi','Ghi chú','Hành động'].map(h=><th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody>{items.map(x=><tr key={x.id} className="border-t border-stone-100"><td className="px-4 py-4">{x.expenseDate?.slice(0,10)}</td><td className="px-4 py-4"><span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">{expenseCategoryLabel[x.category]||x.category}</span></td><td className="px-4 py-4 font-semibold">{x.title}</td><td className="px-4 py-4">{x.quantity}</td><td className="px-4 py-4 font-bold text-[#6F4E37]">{formatCurrency(x.amount)}</td><td className="px-4 py-4 text-stone-500">{x.note||'—'}</td><td className="px-4 py-4"><button onClick={()=>openEdit(x)} className="mr-3 text-stone-500"><Pencil size={17}/></button><button onClick={()=>remove(x)} className="text-red-600"><Trash2 size={17}/></button></td></tr>)}</tbody></table>{!items.length&&<div className="p-10 text-center text-sm text-stone-400">Chưa có khoản chi trong kỳ</div>}</Panel>{form&&<Modal title={form.id?'Sửa khoản chi':'Ghi khoản chi mới'} onClose={()=>setForm(null)}><form onSubmit={save} className="space-y-3"><Field label="Ngày chi *"><input required type="date" className={input} value={form.expenseDate?.slice(0,10)||''} onChange={e=>setForm({...form,expenseDate:e.target.value})}/></Field><Field label="Nhóm chi phí *"><select required className={input} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{expenseCategories.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field><Field label="Tên khoản chi *"><input required className={input} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></Field><Field label="Số lượng *"><input required placeholder="VD: 5 kg, 2 thùng..." className={input} value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/></Field><Field label="Tổng tiền *"><input required type="number" min="0.01" step="any" className={input} value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></Field><Field label="Ghi chú"><textarea className={input} value={form.note||''} onChange={e=>setForm({...form,note:e.target.value})}/></Field><Button type="submit" className="w-full">Lưu khoản chi</Button></form></Modal>}</>;
}
