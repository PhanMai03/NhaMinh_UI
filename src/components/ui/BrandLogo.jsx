export default function BrandLogo({ size = 'md', showText = true }) {
  const dimensions = size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-7 w-7' : 'h-9 w-9';

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={`${dimensions} shrink-0`}
      >
        <rect width="64" height="64" rx="16" fill="#92400E" />
        <path
          d="M14 29L32 14L50 29"
          stroke="#FEF3C7"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 30H40V40C40 44.9706 35.9706 49 31 49C26.0294 49 22 44.9706 22 40V30Z"
          fill="#FEF3C7"
        />
        <path
          d="M40 33H43.5C45.9853 33 48 35.0147 48 37.5C48 39.9853 45.9853 42 43.5 42H40"
          stroke="#FEF3C7"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M31 23C31 23 34 25.5 31 28"
          stroke="#FDE68A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span className="text-lg font-extrabold tracking-tight text-[#1C1917]">
          Nhà Mình
        </span>
      )}
    </span>
  );
}
