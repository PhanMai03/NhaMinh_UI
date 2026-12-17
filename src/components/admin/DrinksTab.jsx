import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { categoryApi } from '../../api/categoryApi';
import { drinkApi } from '../../api/drinkApi';
import { EmptyState, ErrorState, ListSkeleton } from '../ui/StateViews';
import { formatCurrency } from '../../utils/format';

const INITIAL_FORM = {
  id: null,
  categoryId: '',
  name: '',
  description: '',
  basePrice: 35000,
  imageUrl: '',
  isAvailable: true,
  sizes: [{ sizeName: 'M', extraPrice: 0 }, { sizeName: 'L', extraPrice: 8000 }],
};

export default function DrinksTab() {
  const [drinks, setDrinks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [drinkList, catList] = await Promise.all([drinkApi.list({}), categoryApi.list(false)]);
      setDrinks(drinkList);
      setCategories(catList);
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tải danh sách món nước.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSizeChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await drinkApi.save(
        {
          id: form.id,
          categoryId: Number(form.categoryId),
          name: form.name,
          description: form.description || null,
          basePrice: Number(form.basePrice),
          imageUrl: form.imageUrl || null,
          isAvailable: form.isAvailable,
          sizes: form.sizes
            .filter((s) => s.sizeName.trim())
            .map((s) => ({ sizeName: s.sizeName.trim(), extraPrice: Number(s.extraPrice || 0) })),
        },
        form.id
      );
      setForm(INITIAL_FORM);
      await loadData();
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể lưu món nước.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await drinkApi.remove(id);
      await loadData();
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể xóa món nước.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-3xl border border-[#E8DED3] bg-white p-6 shadow-[0_8px_24px_rgba(62,39,35,0.05)]">
        <h2 className="text-lg font-bold text-[#1C1917]">
          {form.id ? 'Cập nhật món nước' : 'Thêm món nước'}
        </h2>
        <div>
          <label htmlFor="drink-cat" className="block text-sm font-medium text-[#1C1917]">
            Danh mục *
          </label>
          <select
            id="drink-cat"
            required
            value={form.categoryId}
            onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 bg-white px-3 text-sm"
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="drink-name" className="block text-sm font-medium text-[#1C1917]">
            Tên món *
          </label>
          <input
            id="drink-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="drink-price" className="block text-sm font-medium text-[#1C1917]">
            Giá gốc (VNĐ) *
          </label>
          <input
            id="drink-price"
            type="number"
            min={0}
            required
            value={form.basePrice}
            onChange={(e) => setForm((p) => ({ ...p, basePrice: e.target.value }))}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="drink-img" className="block text-sm font-medium text-[#1C1917]">
            URL hình ảnh
          </label>
          <input
            id="drink-img"
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="drink-desc" className="block text-sm font-medium text-[#1C1917]">
            Mô tả
          </label>
          <textarea
            id="drink-desc"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#1C1917]">Kích cỡ (Size)</span>
            <button
              type="button"
              onClick={() =>
                setForm((p) => ({ ...p, sizes: [...p.sizes, { sizeName: '', extraPrice: 0 }] }))
              }
              className="text-xs font-semibold text-[#92400E] hover:underline"
            >
              + Thêm size
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {form.sizes.map((s, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label="Tên size"
                  placeholder="M"
                  value={s.sizeName}
                  onChange={(e) => handleSizeChange(idx, 'sizeName', e.target.value)}
                  className="min-h-[38px] w-20 rounded-lg border border-stone-200 px-2.5 text-sm"
                />
                <input
                  type="number"
                  aria-label="Phụ thu"
                  min={0}
                  value={s.extraPrice}
                  onChange={(e) => handleSizeChange(idx, 'extraPrice', e.target.value)}
                  className="min-h-[38px] flex-1 rounded-lg border border-stone-200 px-2.5 text-sm"
                />
                <button
                  type="button"
                  aria-label="Xóa size"
                  onClick={() =>
                    setForm((p) => ({ ...p, sizes: p.sizes.filter((_, i) => i !== idx) }))
                  }
                  className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg text-[#57534E] hover:bg-stone-100"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1917]">
          <input
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))}
            className="h-4 w-4 accent-[#92400E]"
          />
          Đang phục vụ
        </label>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#92400E] px-4 text-sm font-semibold text-white hover:bg-[#78350F] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Đang lưu...' : form.id ? 'Cập nhật' : 'Thêm mới'}
          </button>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(INITIAL_FORM)}
              className="min-h-[44px] cursor-pointer rounded-xl border border-stone-200 px-4 text-sm font-medium"
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-2">
        {loading ? (
          <ListSkeleton rows={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : drinks.length === 0 ? (
          <EmptyState title="Chưa có món nước" description="Thêm món nước đầu tiên ở biểu mẫu bên cạnh." />
        ) : (
          <div className="space-y-2.5">
            {drinks.map((drink) => (
              <div
                key={drink.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8DED3] bg-white px-4 py-3 shadow-[0_4px_14px_rgba(62,39,35,0.04)] transition hover:border-[#D9B08C]"
              >
                <div>
                  <p className="font-bold text-[#1C1917]">
                    {drink.name}
                    <span className="ml-2 text-xs font-medium text-[#57534E]">
                      ({drink.categoryName})
                    </span>
                    {!drink.isAvailable && (
                      <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                        Tạm hết
                      </span>
                    )}
                  </p>
                  <p className="text-sm font-semibold text-[#92400E] tabular-nums">
                    {formatCurrency(drink.basePrice)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Sửa ${drink.name}`}
                    onClick={() =>
                      setForm({
                        id: drink.id,
                        categoryId: String(drink.categoryId),
                        name: drink.name,
                        description: drink.description || '',
                        basePrice: drink.basePrice,
                        imageUrl: drink.imageUrl || '',
                        isAvailable: drink.isAvailable,
                        sizes:
                          drink.sizes?.length > 0
                            ? drink.sizes.map((s) => ({
                                sizeName: s.sizeName,
                                extraPrice: s.extraPrice,
                              }))
                            : [{ sizeName: 'M', extraPrice: 0 }],
                      })
                    }
                    className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl text-[#57534E] hover:bg-stone-100"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Xóa ${drink.name}`}
                    onClick={() => handleDelete(drink.id)}
                    className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
