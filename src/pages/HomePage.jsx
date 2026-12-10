import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Coffee, Search, XCircle } from 'lucide-react';
import { categoryApi } from '../api/categoryApi';
import { drinkApi } from '../api/drinkApi';
import { DrinkGridSkeleton, EmptyState, ErrorState } from '../components/ui/StateViews';
import { formatCurrency } from '../utils/format';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [drinks, setDrinks] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keyword), 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    categoryApi
      .list(true)
      .then(setCategories)
      .catch(() => {
        // Categories filter falls back gracefully if drinks still load
      });
  }, []);

  const fetchDrinks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await drinkApi.list({
        categoryId: selectedCategory,
        keyword: debouncedKeyword,
        onlyAvailable,
      });
      setDrinks(data);
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tải danh sách món nước.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, debouncedKeyword, onlyAvailable]);

  useEffect(() => {
    fetchDrinks();
  }, [fetchDrinks]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Minimalist Hero */}
      <section className="rounded-3xl border border-stone-200 bg-white px-6 py-10 sm:px-10 sm:py-14">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#78350F]">
            <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
            Pha chế thủ công mỗi ngày
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-4xl">
            Hương vị tinh giản, trọn vẹn từng ly tại Nhà Mình
          </h1>
          <p className="mt-3 text-base text-[#57534E]">
            Chọn món cà phê rang mộc hoặc trà sữa nguyên lá, tùy chỉnh độ đá, độ ngọt và topping theo đúng gu của bạn.
          </p>
          <div className="mt-6">
            <a
              href="#menu-section"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#92400E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#78350F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92400E]"
            >
              Xem thực đơn
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section id="menu-section" className="mt-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Lọc theo danh mục">
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className={`min-h-[44px] cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition ${
                selectedCategory === null
                  ? 'bg-[#92400E] text-white'
                  : 'border border-stone-200 bg-white text-[#57534E] hover:border-stone-300 hover:text-[#1C1917]'
              }`}
            >
              Tất cả
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[44px] cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === cat.id
                    ? 'bg-[#92400E] text-white'
                    : 'border border-stone-200 bg-white text-[#57534E] hover:border-stone-300 hover:text-[#1C1917]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <label htmlFor="drink-search" className="sr-only">
                Tìm kiếm món nước
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#57534E]"
                aria-hidden="true"
              />
              <input
                id="drink-search"
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm tên món..."
                className="min-h-[44px] w-full rounded-xl border border-stone-200 bg-white pr-4 pl-10 text-base text-[#1C1917] placeholder:text-stone-400 focus:border-[#92400E] focus:outline-none sm:w-64 sm:text-sm"
              />
            </div>

            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 text-sm font-medium text-[#1C1917]">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 accent-[#92400E]"
              />
              <span>Chỉ hiện món còn</span>
            </label>
          </div>
        </div>

        {/* Menu Grid */}
        <div className="mt-6">
          {loading ? (
            <DrinkGridSkeleton count={8} />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchDrinks} />
          ) : drinks.length === 0 ? (
            <EmptyState
              title="Không tìm thấy món phù hợp"
              description="Thử thay đổi từ khóa tìm kiếm hoặc chọn danh mục khác."
              action={
                (selectedCategory !== null || keyword || onlyAvailable) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(null);
                      setKeyword('');
                      setOnlyAvailable(false);
                    }}
                    className="min-h-[44px] cursor-pointer rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-[#1C1917] hover:bg-stone-50"
                  >
                    Xóa bộ lọc
                  </button>
                )
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {drinks.map((drink) => (
                <Link
                  key={drink.id}
                  to={`/drinks/${drink.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:border-[#92400E]/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92400E]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                    {drink.imageUrl ? (
                      <img
                        src={drink.imageUrl}
                        alt={drink.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#FEF3C7]/40 text-[#92400E]">
                        <Coffee className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                    <span
                      className={`absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        drink.isAvailable
                          ? 'bg-white/95 text-emerald-800'
                          : 'bg-stone-900/85 text-white'
                      }`}
                    >
                      {drink.isAvailable ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          Còn món
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5 text-red-300" aria-hidden="true" />
                          Tạm hết
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#92400E]">
                      {drink.categoryName}
                    </span>
                    <h2 className="mt-1 text-base font-bold text-[#1C1917] group-hover:text-[#92400E]">
                      {drink.name}
                    </h2>
                    {drink.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-[#57534E]">
                        {drink.description}
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <span className="text-base font-bold text-[#1C1917] tabular-nums">
                        {formatCurrency(drink.basePrice)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#92400E]">
                        Chọn món
                        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
