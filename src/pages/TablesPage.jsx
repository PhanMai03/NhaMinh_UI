import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, UtensilsCrossed } from 'lucide-react';
import { tableApi } from '../api/tableApi';
import { useAuth } from '../context/AuthContext';
import { EmptyState, ErrorState, ListSkeleton } from '../components/ui/StateViews';

export default function TablesPage() {
  const { isStaffOrAdmin } = useAuth();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTables = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tableApi.list(true);
      setTables(data);
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tải danh sách bàn.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTables();
  }, [fetchTables]);

  const handleToggleStatus = async (table) => {
    const nextStatus = table.status === 'Available' ? 'Occupied' : 'Available';
    setUpdatingId(table.id);
    try {
      await tableApi.updateStatus(table.id, nextStatus);
      await fetchTables();
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể cập nhật trạng thái bàn.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-gradient-to-br from-[#3E2723] to-[#6F4E37] px-6 py-8 text-white shadow-[0_14px_36px_rgba(62,39,35,0.16)] sm:px-10">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#F2C28F]">Nhà Mình tại quán</p>
        <h1 className="mt-2 text-3xl font-black">Sơ đồ bàn tại quán</h1>
        <p className="mt-2 max-w-xl text-sm text-white/75">
          Theo dõi trực tiếp các bàn đang trống hoặc đang có khách.
        </p>
      </div>

      <div className="mt-8">
        {loading ? (
          <ListSkeleton rows={3} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchTables} />
        ) : tables.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="Chưa có bàn nào hoạt động"
            description="Quản trị viên có thể thêm bàn tại trang Quản lý."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {tables.map((table) => {
              const isAvailable = table.status === 'Available';
              return (
                <div
                  key={table.id}
                  className="flex min-h-[170px] flex-col justify-between rounded-3xl border border-[#E8DED3] bg-white p-5 shadow-[0_8px_24px_rgba(62,39,35,0.05)] transition hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(62,39,35,0.10)]"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#1C1917]">{table.tableName}</h2>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isAvailable
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {isAvailable ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          Còn trống
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                          Đang có khách
                        </>
                      )}
                    </span>
                  </div>

                  {isStaffOrAdmin && (
                    <button
                      type="button"
                      disabled={updatingId === table.id}
                      onClick={() => handleToggleStatus(table)}
                      className="mt-4 min-h-[44px] w-full cursor-pointer rounded-xl border border-[#E8DED3] bg-[#FAF7F2] px-3 py-2 text-sm font-bold text-[#2C1E16] transition hover:border-[#C87D4B] hover:bg-[#F3ECE1] disabled:opacity-50"
                    >
                      {updatingId === table.id
                        ? 'Đang cập nhật...'
                        : isAvailable
                          ? 'Đánh dấu có khách'
                          : 'Đánh dấu bàn trống'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
