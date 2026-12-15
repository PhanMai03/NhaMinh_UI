import { AlertCircle, Coffee, RefreshCw } from 'lucide-react';

export function DrinkGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-[#E8DED3] bg-white p-4 shadow-[0_6px_18px_rgba(62,39,35,0.04)]"
        >
          <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-stone-200" />
          <div className="mt-4 h-4 w-20 animate-pulse rounded bg-stone-200" />
          <div className="mt-2 h-5 w-3/4 animate-pulse rounded bg-stone-200" />
          <div className="mt-2 h-4 w-full animate-pulse rounded bg-stone-100" />
          <div className="mt-4 flex items-center justify-between">
            <div className="h-5 w-24 animate-pulse rounded bg-stone-200" />
            <div className="h-9 w-24 animate-pulse rounded-xl bg-stone-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-20 w-full animate-pulse rounded-3xl border border-[#E8DED3] bg-white"
        />
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon = Coffee, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D9B08C] bg-white px-6 py-16 text-center shadow-[0_6px_18px_rgba(62,39,35,0.04)]">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3ECE1] text-[#6F4E37]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg font-black text-[#2C1E16]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-[#57534E]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-red-100 bg-red-50/70 px-6 py-14 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-700">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-red-900">Không thể tải dữ liệu</h3>
      <p className="mt-1.5 max-w-md text-sm text-red-800">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#92400E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#78350F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92400E]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Thử lại
        </button>
      )}
    </div>
  );
}
