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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#1C1917]">Sơ đồ bàn tại quán</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Theo dõi trực tiếp các bàn đang trống hoặc đang có khách.
        </p>
      </div>

      <div className="mt-6">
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
                  className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5"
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
                      className="mt-4 min-h-[44px] w-full cursor-pointer rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-semibold text-[#1C1917] transition hover:border-[#92400E]/40 hover:bg-[#FEF3C7]/40 disabled:opacity-50"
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
