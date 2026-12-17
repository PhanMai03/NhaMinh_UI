import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Check, ChevronRight, Eye, Image as ImageIcon, Pencil, Plus, QrCode, Search, Trash2, TrendingDown, TrendingUp, X } from 'lucide-react';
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
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [orderType, setOrderType] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');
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
  useEffect(() => { load(); }, [load]);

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
      <Panel className="overflow-x-auto">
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
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => openDetail(o.id)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                    >
                      <Eye size={13} /> Chi tiết
                    </button>
                    {next[o.status] && (
                      <Button className="whitespace-nowrap px-3 py-1.5 text-xs" onClick={() => update(o, next[o.status])}>
                        {nextLabel(o)} <ChevronRight size={14} />
                      </Button>
                    )}
                    {!['Completed', 'Cancelled'].includes(o.status) && (
                      <button onClick={() => update(o, 'Cancelled')} className="text-xs font-semibold text-red-600">
                        Hủy đơn
                      </button>
                    )}
                  </div>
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
                      </div>
                      <span className="font-bold text-[#6F4E37]">{formatCurrency(i.unitPrice * i.quantity)}</span>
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
    </>
  );
}

const productInitial={name:'',categoryId:'',basePrice:'',description:'',imageUrl:'',isAvailable:true,sizes:[{sizeName:'M',extraPrice:0}]};
export function AdminProducts(){const [items,setItems]=useState([]),[cats,setCats]=useState([]),[search,setSearch]=useState(''),[cat,setCat]=useState(''),[form,setForm]=useState(null),[error,setError]=useState('');const load=useCallback(async()=>{try{const [a,b]=await Promise.all([drinkApi.list({}),categoryApi.list(false)]);setItems(unwrap(a));setCats(unwrap(b))}catch(e){setError(e.friendlyMessage||'Không thể tải thực đơn.')}},[]);useEffect(()=>{load()},[load]);const list=items.filter(x=>(x.name||'').toLowerCase().includes(search.toLowerCase())&&(!cat||String(x.categoryId)===cat));const save=async e=>{e.preventDefault();try{await drinkApi.save({...form,categoryId:Number(form.categoryId),basePrice:Number(form.basePrice),sizes:form.sizes.map(s=>({...s,extraPrice:Number(s.extraPrice||0)}))},form.id);setForm(null);load()}catch(e){setError(e.friendlyMessage||'Không thể lưu món.')}};const toggle=async x=>{try{await drinkApi.save({...x,isAvailable:!x.isAvailable},x.id);load()}catch(e){setError(e.friendlyMessage||'Không thể cập nhật trạng thái.')}};const remove=async x=>{if(!confirm(`Xóa món ${x.name}?`))return;try{await drinkApi.remove(x.id);load()}catch(e){setError(e.friendlyMessage||'Không thể xóa món.')}};return <><Header title="Quản lý Thực đơn" action={<Button onClick={()=>setForm(productInitial)}><Plus size={17}/>Thêm món mới</Button>}/><div className="mb-4 flex flex-wrap gap-3"><div className="relative flex-1"><Search className="absolute left-3 top-2.5 text-stone-400" size={18}/><input className={cx(input,'mt-0 pl-10')} placeholder="Tìm theo tên món..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select className={cx(input,'mt-0 w-auto')} value={cat} onChange={e=>setCat(e.target.value)}><option value="">Tất cả danh mục</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><Feedback error={error} onRetry={load}/><Panel className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="bg-stone-50 text-xs text-stone-500"><tr>{['Ảnh','Tên món','Danh mục','Giá bán','Trạng thái','Hành động'].map(h=><th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody>{list.map(x=><tr key={x.id} className="border-t border-stone-100"><td className="px-4 py-3"><div className="h-12 w-12 overflow-hidden rounded-lg bg-stone-100">{x.imageUrl?<img src={x.imageUrl} className="h-full w-full object-cover"/>:<ImageIcon className="m-3 text-stone-400" size={24}/>}</div></td><td className="px-4 py-3 font-bold">{x.name}</td><td className="px-4 py-3">{x.categoryName}</td><td className="px-4 py-3 font-semibold text-[#6F4E37]">{formatCurrency(x.basePrice)}</td><td className="px-4 py-3"><button onClick={()=>toggle(x)} className={cx('rounded-full px-3 py-1 text-xs font-bold',x.isAvailable?'bg-emerald-50 text-emerald-700':'bg-stone-100 text-stone-500')}>{x.isAvailable?'Còn món':'Hết món'}</button></td><td className="px-4 py-3"><button onClick={()=>setForm({...x,sizes:x.sizes?.length?x.sizes:productInitial.sizes})} className="mr-3 text-stone-500"><Pencil size={17}/></button><button onClick={()=>remove(x)} className="text-red-600"><Trash2 size={17}/></button></td></tr>)}</tbody></table></Panel>{form&&<Modal title={form.id?'Sửa món':'Thêm món mới'} onClose={()=>setForm(null)}><form onSubmit={save} className="space-y-3"><Field label="Tên món *"><input required className={input} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></Field><Field label="Danh mục *"><select required className={input} value={form.categoryId} onChange={e=>setForm({...form,categoryId:e.target.value})}><option value="">Chọn danh mục</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field><Field label="Giá bán *"><input required type="number" className={input} value={form.basePrice} onChange={e=>setForm({...form,basePrice:e.target.value})}/></Field><Field label="Mô tả"><textarea className={input} value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})}/></Field><Field label="URL ảnh"><input type="url" className={input} value={form.imageUrl||''} onChange={e=>setForm({...form,imageUrl:e.target.value})}/></Field><Button type="submit" className="w-full"><Check size={17}/>Lưu món</Button></form></Modal>}</>;}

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
