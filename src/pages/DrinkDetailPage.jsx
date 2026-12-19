import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Coffee, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { drinkApi } from '../api/drinkApi';
import { toppingApi } from '../api/toppingApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ErrorState, ListSkeleton } from '../components/ui/StateViews';
import { formatCurrency } from '../utils/format';
import { reviewApi } from '../api/reviewApi';

const ICE_LEVELS = ['100%', '70%', '50%', '0%'];
const SUGAR_LEVELS = ['100%', '70%', '50%', '0%'];

export default function DrinkDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [drink, setDrink] = useState(null);
  const [toppings, setToppings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviews, setReviews] = useState([]);

  const [selectedSize, setSelectedSize] = useState('M');
  const [iceLevel, setIceLevel] = useState('100%');
  const [sugarLevel, setSugarLevel] = useState('100%');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [drinkData, toppingData, reviewData] = await Promise.all([
        drinkApi.get(id),
        toppingApi.list(true),
        reviewApi.listByDrink(id),
      ]);
      setDrink(drinkData);
      setToppings(toppingData);
      setReviews(reviewData);
      if (drinkData.sizes?.length > 0) {
        setSelectedSize(drinkData.sizes[0].sizeName);
      }
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tải thông tin món nước.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const unitPrice = useMemo(() => {
    if (!drink) return 0;
    const sizeObj = drink.sizes?.find((s) => s.sizeName === selectedSize);
    const toppingSum = toppings
      .filter((t) => selectedToppings.includes(t.id))
      .reduce((acc, t) => acc + t.price, 0);
    return drink.basePrice + (sizeObj?.extraPrice || 0) + toppingSum;
  }, [drink, selectedSize, toppings, selectedToppings]);

  const toggleTopping = (toppingId) => {
    setSelectedToppings((prev) =>
      prev.includes(toppingId) ? prev.filter((item) => item !== toppingId) : [...prev, toppingId]
    );
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      await addToCart({
        drinkId: drink.id,
        sizeName: selectedSize,
        iceLevel,
        sugarLevel,
        quantity,
        toppingIds: selectedToppings,
      });
      setFeedback({ type: 'success', message: 'Đã thêm món vào giỏ hàng.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.friendlyMessage || 'Không thể thêm vào giỏ hàng.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <ListSkeleton rows={4} />
      </div>
    );
  }

  if (error || !drink) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState message={error || 'Không tìm thấy món nước.'} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#57534E] hover:text-[#1C1917]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay lại thực đơn
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 rounded-[2rem] border border-[#E8DED3] bg-white p-4 shadow-[0_16px_44px_rgba(62,39,35,0.08)] sm:p-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:p-8">
        <div className="aspect-square w-full overflow-hidden rounded-3xl bg-[#F3ECE1]">
          {drink.imageUrl ? (
            <img
              src={drink.imageUrl}
              alt={drink.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#FEF3C7]/40 text-[#92400E]">
              <Coffee className="h-16 w-16" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex flex-col px-1 py-1 sm:px-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#92400E]">
            {drink.categoryName}
          </span>
          <h1 className="mt-1 text-3xl font-black text-[#2C1E16] sm:text-4xl">
            {drink.name}
          </h1>
          {drink.description && (
            <p className="mt-2 text-sm text-[#57534E]">{drink.description}</p>
          )}
          <div className="mt-3 flex items-center gap-2 text-sm text-amber-600">
            <span className="inline-flex items-center gap-1 font-bold"><Star className="h-4 w-4 fill-current" /> {Number(drink.averageRating || 0).toFixed(1)}</span>
            <span className="text-[#8C7B70]">({drink.reviewCount || 0} đánh giá)</span>
          </div>
          <p className="mt-4 text-3xl font-black text-[#6F4E37] tabular-nums">
            {formatCurrency(unitPrice * quantity)}
          </p>

          {/* Size */}
          {drink.sizes?.length > 0 && (
            <div className="mt-6">
              <span className="block text-sm font-semibold text-[#1C1917]">Kích cỡ</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {drink.sizes.map((s) => (
                  <button
                    key={s.id || s.sizeName}
                    type="button"
                    onClick={() => setSelectedSize(s.sizeName)}
                    className={`min-h-[44px] cursor-pointer rounded-xl border px-4 py-2 text-sm font-medium transition ${
                      selectedSize === s.sizeName
                        ? 'border-[#92400E] bg-[#FEF3C7] text-[#78350F] font-semibold'
                        : 'border-stone-200 bg-white text-[#57534E] hover:border-stone-300'
                    }`}
                  >
                    Size {s.sizeName}
                    {s.extraPrice > 0 && ` (+${formatCurrency(s.extraPrice)})`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Ice & Sugar */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-sm font-semibold text-[#1C1917]">Lượng đá</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {ICE_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setIceLevel(level)}
                    className={`min-h-[40px] cursor-pointer rounded-lg border px-3 text-sm font-medium transition ${
                      iceLevel === level
                        ? 'border-[#92400E] bg-[#FEF3C7] text-[#78350F]'
                        : 'border-stone-200 bg-white text-[#57534E]'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="block text-sm font-semibold text-[#1C1917]">Lượng đường</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {SUGAR_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSugarLevel(level)}
                    className={`min-h-[40px] cursor-pointer rounded-lg border px-3 text-sm font-medium transition ${
                      sugarLevel === level
                        ? 'border-[#92400E] bg-[#FEF3C7] text-[#78350F]'
                        : 'border-stone-200 bg-white text-[#57534E]'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toppings */}
          {toppings.length > 0 && (
            <div className="mt-5">
              <span className="block text-sm font-semibold text-[#1C1917]">Topping thêm</span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {toppings.map((t) => {
                  const checked = selectedToppings.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTopping(t.id)}
                      className={`flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-left text-sm transition ${
                        checked
                          ? 'border-[#92400E] bg-[#FEF3C7]/60 text-[#78350F]'
                          : 'border-stone-200 bg-white text-[#1C1917] hover:border-stone-300'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked ? 'border-[#92400E] bg-[#92400E] text-white' : 'border-stone-300'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                        </span>
                        {t.name}
                      </span>
                      <span className="text-xs font-semibold tabular-nums">
                        +{formatCurrency(t.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Submit */}
          <div className="mt-6 flex flex-wrap items-center gap-4 pt-4">
            <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
              <button
                type="button"
                aria-label="Giảm số lượng"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center text-[#1C1917] hover:bg-stone-100 rounded-l-xl"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="w-10 text-center text-sm font-bold tabular-nums">{quantity}</span>
              <button
                type="button"
                aria-label="Tăng số lượng"
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center text-[#1C1917] hover:bg-stone-100 rounded-r-xl"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              disabled={!drink.isAvailable || submitting}
              onClick={handleAddToCart}
              className="inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6F4E37] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_18px_rgba(111,78,55,0.20)] transition hover:-translate-y-0.5 hover:bg-[#563A29] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {!drink.isAvailable
                ? 'Món hiện tạm hết'
                : submitting
                  ? 'Đang thêm...'
                  : 'Thêm vào giỏ hàng'}
            </button>
          </div>

          {feedback.message && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-4 flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              <span>{feedback.message}</span>
              {feedback.type === 'success' && (
                <Link to="/cart" className="font-semibold underline">
                  Xem giỏ hàng
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
      <section className="mt-8 rounded-[2rem] border border-[#E8DED3] bg-white p-5 sm:p-7">
        <h2 className="text-xl font-black text-[#2C1E16]">Đánh giá từ khách hàng</h2>
        {reviews.length === 0 ? <p className="mt-3 text-sm text-[#8C7B70]">Chưa có đánh giá cho món này.</p> : <div className="mt-4 space-y-4">{reviews.map((review) => <article key={review.id} className="border-b border-[#F0E7DE] pb-4 last:border-0"><div className="flex items-center gap-1 text-amber-500">{Array.from({ length: 5 }, (_, index) => <Star key={index} className={`h-4 w-4 ${index < review.rating ? 'fill-current' : ''}`} />)}</div>{review.comment && <p className="mt-2 text-sm text-[#57534E]">{review.comment}</p>}<p className="mt-1 text-xs text-[#A59487]">{new Date(review.createdDate).toLocaleDateString('vi-VN')}</p></article>)}</div>}
      </section>
    </div>
  );
}
