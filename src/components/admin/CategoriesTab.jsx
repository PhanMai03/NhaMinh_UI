import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { categoryApi } from '../../api/categoryApi';
import { EmptyState, ErrorState, ListSkeleton } from '../ui/StateViews';

const INITIAL_FORM = { id: null, name: '', description: '', isActive: true };

export default function CategoriesTab() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await categoryApi.list(false));
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tải danh mục.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await categoryApi.save(
        {
          id: form.id,
          name: form.name,
          description: form.description || null,
          isActive: form.isActive,
        },
        form.id
      );
      setForm(INITIAL_FORM);
      await loadItems();
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể lưu danh mục.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await categoryApi.remove(id);
      await loadItems();
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể xóa danh mục.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-3xl border border-[#E8DED3] bg-white p-6 shadow-[0_8px_24px_rgba(62,39,35,0.05)]">
        <h2 className="text-lg font-bold text-[#1C1917]">
          {form.id ? 'Cập nhật danh mục' : 'Thêm danh mục'}
        </h2>
        <div>
          <label htmlFor="cat-name" className="block text-sm font-medium text-[#1C1917]">
            Tên danh mục *
          </label>
          <input
            id="cat-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="cat-desc" className="block text-sm font-medium text-[#1C1917]">
            Mô tả
          </label>
          <input
            id="cat-desc"
            type="text"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-stone-200 px-3 text-sm"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1917]">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
            className="h-4 w-4 accent-[#92400E]"
          />
          Đang hoạt động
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
          <ErrorState message={error} onRetry={loadItems} />
        ) : items.length === 0 ? (
          <EmptyState title="Chưa có danh mục" description="Tạo danh mục đầu tiên ở biểu mẫu bên cạnh." />
        ) : (
          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-[#E8DED3] bg-white px-4 py-3 shadow-[0_4px_14px_rgba(62,39,35,0.04)] transition hover:border-[#D9B08C]"
              >
                <div>
                  <p className="font-bold text-[#1C1917]">
                    {item.name}
                    {!item.isActive && (
                      <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                        Ẩn
                      </span>
                    )}
                  </p>
                  {item.description && <p className="text-xs text-[#57534E]">{item.description}</p>}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Sửa ${item.name}`}
                    onClick={() =>
                      setForm({
                        id: item.id,
                        name: item.name,
                        description: item.description || '',
                        isActive: item.isActive,
                      })
                    }
                    className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-xl text-[#57534E] hover:bg-stone-100"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Xóa ${item.name}`}
                    onClick={() => handleDelete(item.id)}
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
