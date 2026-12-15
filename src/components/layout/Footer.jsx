import BrandLogo from '../ui/BrandLogo';

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-7 text-sm text-[#57534E] sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex items-center gap-2 font-semibold text-[#1C1917]">
          <BrandLogo size="sm" showText={false} />
          <span>Nhà Mình — Cà Phê & Trà Sữa</span>
        </div>
        <p>Tối giản trong từng giọt hương vị. Mở cửa hàng ngày 07:30 – 22:00.</p>
      </div>
    </footer>
  );
}
