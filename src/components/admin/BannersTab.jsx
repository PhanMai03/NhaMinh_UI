import { useCallback, useEffect, useState } from 'react';
import { Eye, Image, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { bannerApi } from '../../api/bannerApi';
import { formatDateTime } from '../../utils/format';

const EMPTY_FORM = { title: '', imageUrl: '', linkUrl: '', displayOrder: 0, isActive: true, startDate: '', endDate: '' };
const input = 'mt-1 w-full rounded-xl border border-[#E4D9CF] bg-[#FFFCF9] px-3 py-2.5 text-sm outline-none transition focus:border-[#C87D4B] focus:ring-4 focus:ring-[#C87D4B]/10';
const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 16) : '');
const toApiDate = (value) => (value ? new Date(value).toISOString() : null);

function Modal({ title, children, onClose }) {
  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2C1E16]/55 p-4 backdrop-blur-sm"><div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-[#FFFCF9] p-6 shadow-2xl"><div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-black text-[#2C1E16]">{title}</h2><button type="button" onClick={onClose} className="rounded-xl p-2 text-stone-500 hover:bg-[#F3ECE1]">×</button></div>{children}</div></div>;
}

export default function BannersTab() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems(await bannerApi.listAdmin()); } catch (err) { setError(err.friendlyMessage || 'Không thể tải danh sách banner.'); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form, displayOrder: Number(form.displayOrder), startDate: toApiDate(form.startDate), endDate: toApiDate(form.endDate) };
      if (form.id) await bannerApi.update(form.id, payload); else await bannerApi.create(payload);
      setForm(null); await load();
    } catch (err) { setError(err.friendlyMessage || 'Không thể lưu banner.'); } finally { setSaving(false); }
  };
  const remove = async (item) => { if (!window.confirm(`Xóa banner “${item.title}”?`)) return; try { await bannerApi.remove(item.id); await load(); } catch (err) { setError(err.friendlyMessage || 'Không thể xóa banner.'); } };
  const toggle = async (item) => { try { await bannerApi.setActive(item.id, !item.isActive); await load(); } catch (err) { setError(err.friendlyMessage || 'Không thể đổi trạng thái banner.'); } };

  return <div className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#C87D4B]">Trang chủ</p><h1 className="mt-1 text-3xl font-black text-[#2C1E16]">Quản lý Banner</h1><p className="mt-2 text-sm text-stone-500">Banner public được hiển thị theo thứ tự và thời gian hiệu lực.</p></div><button type="button" onClick={() => setForm({ ...EMPTY_FORM })} className="inline-flex items-center gap-2 rounded-xl bg-[#6F4E37] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#563a29]"><Plus size={17} /> Thêm banner</button></div>
    {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
    {loading ? <div className="rounded-2xl bg-white p-8 text-center text-sm text-stone-500">Đang tải banner...</div> : items.length === 0 ? <div className="rounded-2xl border border-dashed border-[#D9B08C] bg-white p-12 text-center"><Image className="mx-auto text-[#C87D4B]" size={32} /><p className="mt-3 font-bold">Chưa có banner</p><p className="mt-1 text-sm text-stone-500">Thêm banner đầu tiên cho trang chủ.</p></div> : <div className="overflow-x-auto rounded-2xl border border-[#E8DED3] bg-white"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-stone-50 text-xs text-stone-500"><tr>{['Ảnh', 'Tiêu đề', 'Thứ tự', 'Hiệu lực', 'Trạng thái', 'Thao tác'].map((x) => <th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody>{items.map((item) => <tr key={item.id} className="border-t border-stone-100"><td className="px-4 py-3"><img src={item.imageUrl} alt="" className="h-14 w-24 rounded-lg object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} /></td><td className="max-w-xs px-4 py-3"><p className="font-bold">{item.title}</p>{item.linkUrl && <p className="mt-1 truncate text-xs text-stone-500">{item.linkUrl}</p>}</td><td className="px-4 py-3 font-bold">{item.displayOrder}</td><td className="px-4 py-3 text-xs text-stone-500">{item.startDate ? formatDateTime(item.startDate) : 'Ngay'}<br />→ {item.endDate ? formatDateTime(item.endDate) : 'Không hạn'}</td><td className="px-4 py-3"><button type="button" onClick={() => toggle(item)} className={`rounded-full px-3 py-1 text-xs font-bold ${item.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'}`}><Power size={13} className="mr-1 inline" />{item.isActive ? 'Đang bật' : 'Đang tắt'}</button></td><td className="px-4 py-3"><button type="button" title="Sửa" onClick={() => setForm({ ...item, startDate: toInputDate(item.startDate), endDate: toInputDate(item.endDate) })} className="mr-3 text-stone-500 hover:text-[#6F4E37]"><Pencil size={17} /></button><button type="button" title="Xóa" onClick={() => remove(item)} className="text-red-600"><Trash2 size={17} /></button></td></tr>)}</tbody></table></div>}
    {form && <Modal title={form.id ? 'Sửa banner' : 'Thêm banner'} onClose={() => setForm(null)}><form onSubmit={save} className="space-y-3"><label className="block text-sm font-bold">Tiêu đề *<input required maxLength={200} className={input} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label><label className="block text-sm font-bold">URL hình ảnh *<input required type="url" className={input} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></label><label className="block text-sm font-bold">Link khi nhấn<input type="text" className={input} placeholder="/promotions hoặc https://..." value={form.linkUrl || ''} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} /></label><div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-bold">Thứ tự hiển thị<input required type="number" min="0" className={input} value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} /></label><label className="flex items-end gap-2 pb-2 text-sm font-bold"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Đang bật</label></div><div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm font-bold">Bắt đầu<input type="datetime-local" className={input} value={form.startDate || ''} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></label><label className="block text-sm font-bold">Kết thúc<input type="datetime-local" className={input} value={form.endDate || ''} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></label></div><button disabled={saving} className="w-full rounded-xl bg-[#6F4E37] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{saving ? 'Đang lưu...' : 'Lưu banner'}</button></form></Modal>}
  </div>;
}
