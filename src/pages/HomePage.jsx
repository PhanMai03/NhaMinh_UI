import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bike, CheckCircle2, Coffee, Heart, QrCode, Search, SlidersHorizontal, XCircle } from 'lucide-react';
import { categoryApi } from '../api/categoryApi';
import { drinkApi } from '../api/drinkApi';
import { bannerApi } from '../api/bannerApi';
import { DrinkGridSkeleton, EmptyState, ErrorState } from '../components/ui/StateViews';
import { formatCurrency } from '../utils/format';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1800&q=88';
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=1000&q=85';
const HERO_SLIDES = [
  { image: HERO_IMAGE, badge: 'NHÀ MÌNH COFFEE & TEA', title: 'Hương vị thủ công, trọn vẹn từng ly tại Nhà Mình', description: 'Cà phê rang mộc, trà sữa nguyên lá và những phút giây ấm áp được pha riêng cho bạn.' },
  { image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1800&q=88', badge: 'PRACTICED WITH CARE', title: 'Một khoảng nghỉ dịu dàng giữa ngày bận rộn', description: 'Chọn vị bạn thích, tùy chỉnh theo gu và để Nhà Mình chuẩn bị phần còn lại.' },
  { image: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=1800&q=88', badge: 'FRESHLY MADE DAILY', title: 'Ly ngon được pha mới mỗi ngày', description: 'Nguyên liệu rõ vị, pha chế vừa đủ và giao đến tay bạn thật trọn vẹn.' },
];
const CATEGORY_IMAGES = [
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=85',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=85',
  'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=700&q=85',
  'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85',
  'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=85',
];

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [drinks, setDrinks] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide((slide) => (slide + 1) % Math.max(heroSlides.length, 1)), 6500);
    return () => clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    bannerApi.list().then(setBanners).catch(() => setBanners([]));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keyword), 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    categoryApi.list(true).then(setCategories).catch(() => {});
  }, []);

  const fetchDrinks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setDrinks(await drinkApi.list({ categoryId: selectedCategory, keyword: debouncedKeyword, onlyAvailable }));
    } catch (err) {
      setError(err.friendlyMessage || 'Không thể tải thực đơn đồ uống.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, debouncedKeyword, onlyAvailable]);

  useEffect(() => {
    fetchDrinks();
  }, [fetchDrinks]);

  const scrollToMenu = (event) => {
    event.preventDefault();
    document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const categoryCards = [
    { id: null, name: 'Tất cả', image: CATEGORY_IMAGES[0] },
    ...categories.slice(0, 4).map((category, index) => ({
      id: category.id,
      name: category.name,
      image: drinks[index]?.imageUrl || CATEGORY_IMAGES[index + 1],
    })),
  ];
  const heroSlides = banners.length
    ? banners.map((banner) => ({
        image: banner.imageUrl,
        badge: 'NHÀ MÌNH COFFEE & TEA',
        title: banner.title,
        description: '',
        linkUrl: banner.linkUrl,
      }))
    : HERO_SLIDES;
  const safeSlideIndex = Math.min(currentSlide, heroSlides.length - 1);
  const slide = heroSlides[Math.max(safeSlideIndex, 0)];

  return (
    <div className="bg-[#FAF7F2]">
      {/* Thanh thông báo full-width */}
      <div className="w-full bg-[#3E2723] px-4 py-2.5 text-center text-[11px] font-semibold leading-5 tracking-wide text-[#FAF7F2] sm:px-6 sm:text-xs lg:px-8">
        Mở cửa: 07:30 - 22:00 hàng ngày <span className="mx-1.5 text-[#C87D4B]">&bull;</span> Giao nhanh 20 phút <span className="mx-1.5 text-[#C87D4B]">&bull;</span> Miễn phí topping đơn từ 100k
      </div>

      {/* Phần nội dung chính căn giữa max-w-7xl */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="relative left-1/2 mt-0 h-[calc(100svh-7rem)] min-h-[480px] w-screen -translate-x-1/2 overflow-hidden shadow-[0_10px_28px_rgba(44,30,22,0.12)]">
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.title}
            className="h-full w-full object-cover transition-opacity duration-500"
            onError={(event) => {
              event.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2C1E16]/90 via-[#2C1E16]/55 to-[#2C1E16]/10" />
          <div className="absolute inset-0 flex max-w-2xl flex-col justify-center px-5 py-5 text-white sm:px-10 sm:py-8 lg:px-14">
            <span className="w-fit rounded-full bg-[#C87D4B] px-3 py-1.5 text-[10px] font-extrabold tracking-[.16em]">{slide.badge}</span>
            <h1 className="mt-3 text-[1.75rem] font-black leading-[1.08] sm:text-4xl lg:text-5xl">{slide.title}</h1>
            <p className="mt-2 max-w-lg text-xs leading-5 text-white/85 sm:text-sm lg:text-base">{slide.description}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="#menu-section" onClick={scrollToMenu} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C87D4B] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-black/15 transition hover:bg-[#d9915e]">Đặt món ngay <ArrowRight className="h-4 w-4" /></a>
              <a href={slide.linkUrl || '#promo-section'} className="inline-flex min-h-[44px] items-center rounded-xl border border-white/70 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-[#6F4E37]">Xem ưu đãi</a>
            </div>
          </div>
          <div className="absolute bottom-6 right-5 flex items-center gap-2 sm:bottom-8 sm:right-10">
            {heroSlides.map((heroSlide, index) => <button key={`${heroSlide.image}-${index}`} type="button" aria-label={`Chuyển đến banner ${index + 1}`} onClick={() => setCurrentSlide(index)} className={`h-2 rounded-full transition-all ${index === safeSlideIndex ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'}`} />)}
          </div>
          <button
            type="button"
            aria-label="Banner trước"
            onClick={() => setCurrentSlide((safeSlideIndex - 1 + heroSlides.length) % heroSlides.length)}
            className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white backdrop-blur-sm transition hover:bg-white hover:text-[#6F4E37] sm:flex"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Banner tiếp theo"
            onClick={() => setCurrentSlide((safeSlideIndex + 1) % heroSlides.length)}
            className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white backdrop-blur-sm transition hover:bg-white hover:text-[#6F4E37] sm:flex"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
          <div className="hidden">
            <span className="w-fit rounded-full bg-[#C87D4B] px-3 py-1.5 text-[10px] font-extrabold tracking-[.16em]">
              NHÀ MÌNH COFFEE & TEA
            </span>
            <h1 className="mt-3 text-[1.75rem] font-black leading-[1.08] sm:text-4xl lg:text-5xl">
              Hương vị thủ công, trọn vẹn từng ly tại Nhà Mình
            </h1>
            <p className="mt-2 max-w-lg text-xs leading-5 text-white/85 sm:text-sm lg:text-base">
              Cà phê rang mộc, trà sữa nguyên lá và những phút giây ấm áp được pha riêng cho bạn.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href="#menu-section"
                onClick={scrollToMenu}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C87D4B] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-black/15 transition hover:bg-[#d9915e]"
              >
                Đặt món ngay <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#promo-section"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-white/70 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white hover:text-[#6F4E37]"
              >
                Xem ưu đãi
              </a>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#C87D4B]">Chọn theo gu</p>
              <h2 className="mt-1 text-2xl font-black text-[#2C1E16] sm:text-3xl">Khám phá thực đơn</h2>
            </div>
            <a
              href="#menu-section"
              onClick={scrollToMenu}
              className="hidden items-center gap-1 text-sm font-bold text-[#6F4E37] sm:inline-flex"
            >
              Xem tất cả <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
            {categoryCards.map((category) => (
              <button
                key={category.id ?? 'all'}
                type="button"
                onClick={() => {
                  setSelectedCategory(category.id);
                  document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`group rounded-2xl p-2 text-left transition ${
                  selectedCategory === category.id ? 'bg-[#F1E7D8] ring-2 ring-[#C87D4B]' : 'bg-white hover:-translate-y-1 hover:shadow-md'
                }`}
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="aspect-square w-full rounded-2xl object-cover"
                  onError={(event) => {
                    event.currentTarget.src = CATEGORY_IMAGES[0];
                  }}
                />
                <span
                  className={`mt-2 block px-1 text-center text-xs font-bold ${
                    selectedCategory === category.id ? 'text-[#6F4E37]' : 'text-[#6B5A4D]'
                  }`}
                >
                  {category.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section id="promo-section" className="grid scroll-mt-24 gap-4 md:grid-cols-2">
          <article className="relative min-h-[200px] overflow-hidden rounded-2xl bg-[#4A5D4E] p-6 text-white sm:p-8">
            <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
            <p className="relative text-xs font-bold uppercase tracking-[.16em] text-[#DCE5D4]">SIGNATURE TEA</p>
            <h3 className="relative mt-3 max-w-sm text-2xl font-black leading-tight">Trà Ô Long Nướng đặc sản</h3>
            <p className="relative mt-2 max-w-sm text-sm text-white/75">Ủ trà 24h đậm vị tự nhiên, thơm dịu trong từng ngụm.</p>
            <a
              href="#menu-section"
              onClick={scrollToMenu}
              className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold transition hover:bg-white hover:text-[#4A5D4E]"
            >
              Thử ngay <ArrowRight className="h-4 w-4" />
            </a>
          </article>
          <article className="relative min-h-[200px] overflow-hidden rounded-2xl bg-[#8C583A] p-6 text-white sm:p-8">
            <div className="absolute -bottom-12 -right-4 h-40 w-40 rounded-full bg-[#D4A373]/30 blur-2xl" />
            <p className="relative text-xs font-bold uppercase tracking-[.16em] text-[#F8DDC5]">WELCOME OFFER</p>
            <h3 className="relative mt-3 max-w-sm text-2xl font-black leading-tight">Ưu đãi bạn mới</h3>
            <p className="relative mt-2 max-w-sm text-sm text-white/80">
              Nhập mã <strong>NHAMINH15</strong> giảm ngay 15%.
            </p>
            <a
              href="#menu-section"
              onClick={scrollToMenu}
              className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#8C583A] transition hover:bg-[#F3ECE1]"
            >
              Đặt liền <ArrowRight className="h-4 w-4" />
            </a>
          </article>
        </section>

        <section id="menu-section" className="scroll-mt-24 py-12 sm:py-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#C87D4B]">Pha mới mỗi ngày</p>
              <h2 className="mt-1 text-3xl font-black text-[#2C1E16]">Thực đơn Nhà Mình</h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <label htmlFor="drink-search" className="sr-only">
                  Tìm kiếm món nước
                </label>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
                <input
                  id="drink-search"
                  type="search"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Tìm tên món..."
                  className="min-h-[44px] w-full rounded-xl border border-[#E6D9CC] bg-white pl-10 pr-4 text-sm outline-none focus:border-[#C87D4B] sm:w-64"
                />
              </div>
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#E6D9CC] bg-white px-3.5 text-sm font-medium text-[#2C1E16]">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(event) => setOnlyAvailable(event.target.checked)}
                  className="h-4 w-4 accent-[#C87D4B]"
                />{' '}
                Chỉ hiện món còn
              </label>
            </div>
          </div>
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
                      className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold"
                    >
                      Xóa bộ lọc
                    </button>
                  )
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {drinks.map((drink, index) => {
                  const isBestSeller = index < 3 && drink.isAvailable;
                  return (
                    <Link
                      key={drink.id}
                      to={`/drinks/${drink.id}`}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE2D6] bg-white shadow-[0_2px_10px_rgba(44,30,22,0.03)] transition hover:-translate-y-1 hover:border-[#C87D4B]/50 hover:shadow-[0_12px_28px_rgba(44,30,22,0.10)]"
                    >
                      <div className="relative aspect-square w-full overflow-hidden bg-[#F1E7DC]">
                        {drink.imageUrl ? (
                          <img
                            src={drink.imageUrl}
                            alt={drink.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            onError={(event) => {
                              event.currentTarget.src = FALLBACK_IMAGE;
                            }}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#C87D4B]">
                            <Coffee className="h-10 w-10" />
                          </div>
                        )}
                        <span
                          className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isBestSeller
                              ? 'bg-[#C87D4B] text-white'
                              : drink.isAvailable
                              ? 'bg-white/95 text-emerald-800'
                              : 'bg-stone-900/85 text-white'
                          }`}
                        >
                          {isBestSeller ? (
                            'Best Seller'
                          ) : drink.isAvailable ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Còn món
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5 text-red-300" /> Tạm hết
                            </>
                          )}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <span className="text-xs font-semibold uppercase tracking-wide text-[#C87D4B]">{drink.categoryName}</span>
                        <h3 className="mt-1 text-base font-bold text-[#2C1E16]">{drink.name}</h3>
                        {drink.description && <p className="mt-1 line-clamp-2 text-sm text-[#8C7B70]">{drink.description}</p>}
                        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                          <span className="text-base font-bold text-[#6F4E37]">{formatCurrency(drink.basePrice)}</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F3ECE1] px-3.5 py-1.5 text-sm font-medium text-[#6F4E37] transition group-hover:bg-[#6F4E37] group-hover:text-white">
                            Chọn món <ArrowRight className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Section 4 bước đặt món full-width */}
      <section className="w-full bg-[#3E2723] px-4 py-10 text-[#FAF7F2] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#D4A373]">Đặt món thật đơn giản</p>
            <h2 className="mt-2 text-3xl font-black">Đặt món dễ dàng trong 4 bước</h2>
            <p className="mt-3 text-sm leading-6 text-[#E8D8CA]">
              Nhà Mình chọn hạt cà phê rang mộc và nguyên liệu rõ vị để mỗi ly đến tay bạn luôn trọn vẹn.
            </p>
          </div>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [Heart, 'Chọn món yêu thích'],
              [SlidersHorizontal, 'Tùy chỉnh đường, đá & topping'],
              [QrCode, 'Thanh toán QR tiện lợi'],
              [Bike, 'Giao tận tay trong 20 phút'],
            ].map(([Icon, title], index) => (
              <div key={title} className="flex gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C87D4B] text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-xs font-bold text-[#D4A373]">0{index + 1}</span>
                  <p className="mt-1 text-sm font-bold leading-5">{title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
