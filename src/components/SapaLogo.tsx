import React from 'react';

interface SapaLogoProps {
  variant?: 'dark' | 'light';
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const SapaLogo: React.FC<SapaLogoProps> = ({
  variant = 'dark',
  showSubtitle = false,
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 46 : 38;
  const titleClass =
    size === 'sm'
      ? 'text-lg font-extrabold tracking-tight'
      : size === 'lg'
        ? 'text-2xl font-extrabold tracking-tight'
        : 'text-xl font-extrabold tracking-tight';

  const textColor = variant === 'dark' ? 'text-white' : 'text-[#101735]';
  const subColor = variant === 'dark' ? 'text-white/70' : 'text-[#101735]/65';

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer flowing S-cycle arcs matching the SAPA visual identity */}
        <path
          d="M14 29C14 18.5 22.5 10 33 10C39.2 10 44.7 13 48.2 17.6"
          stroke="#174BFA"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M50 35C50 45.5 41.5 54 31 54C24.8 54 19.3 51 15.8 46.4"
          stroke="#B8F500"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M21 25C24.2 21.8 29.1 20.5 34.4 22.1C40.1 23.8 43.2 28.4 43 33.8"
          stroke={variant === 'dark' ? '#FFFFFF' : '#101735'}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M43 39C39.8 42.2 34.9 43.5 29.6 41.9C23.9 40.2 20.8 35.6 21 30.2"
          stroke="#174BFA"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Speech bubble top-right (Aspirasi & Informasi) */}
        <rect x="37" y="6" width="21" height="14" rx="7" fill="#174BFA" />
        <path d="M40 18L36 22.5L43.5 20Z" fill="#174BFA" />
        <circle cx="43.5" cy="13" r="1.7" fill="#B8F500" />
        <circle cx="47.5" cy="13" r="1.7" fill="#B8F500" />
        <circle cx="51.5" cy="13" r="1.7" fill="#B8F500" />
        {/* Checkmark badge bottom-left (Absensi) */}
        <circle
          cx="15"
          cy="48"
          r="9"
          fill={variant === 'dark' ? '#101735' : '#FFFFFF'}
          stroke="#B8F500"
          strokeWidth="2.5"
        />
        <path
          d="M11.2 48.2L13.8 50.8L19.2 45.2"
          stroke="#B8F500"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span className={`font-display whitespace-nowrap ${titleClass} ${textColor}`}>
          SAPA
        </span>
        {showSubtitle && (
          <span
            className={`text-[10px] font-medium tracking-wide mt-0.5 whitespace-nowrap ${subColor}`}
          >
            Sarana Absensi, Aspirasi &amp; Informasi
          </span>
        )}
      </div>
    </div>
  );
};
