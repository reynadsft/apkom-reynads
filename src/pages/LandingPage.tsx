import React from 'react';
import { ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';
import type { AccountSession, PageId } from '../types/sapa';
import { getGreetingText } from '../utils/userIdentity';
import { SapaLogo } from '../components/SapaLogo';

interface LandingPageProps {
  session: AccountSession;
  onEnterPortal: (targetPage: PageId) => void;
  onOpenAccountModal: () => void;
  onOpenAdminGate: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  session,
  onEnterPortal,
  onOpenAccountModal,
  onOpenAdminGate,
}) => {
  const greeting = getGreetingText(session);

  return (
    <div className="min-h-screen bg-[#101735] text-white relative overflow-x-clip flex flex-col justify-between">
      {/* Subtle ambient glow accents contained in pointer-events-none layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full bg-[#174BFA]/25 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full bg-[#B8F500]/12 blur-3xl" />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-6 py-5 flex items-center justify-between gap-4">
        <SapaLogo variant="dark" size="sm" />

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenAccountModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors min-h-[40px]"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#B8F500]" />
            <span>
              {session.connected
                ? session.displayName || session.email
                : 'Profil Pengguna'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAdminGate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white/85 hover:text-white transition-colors min-h-[40px]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#B8F500]" />
            <span className="hidden sm:inline">Admin HRD</span>
          </button>
        </div>
      </header>

      {/* Centered Simple Hero: Logo, App Name, Slogan & CTA */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="max-w-2xl mx-auto flex flex-col items-center space-y-6">
          <SapaLogo variant="dark" size="lg" />

          <div className="space-y-2.5">
            <h1 className="text-4xl sm:text-6xl font-extrabold font-display tracking-tight text-white">
              SAPA
            </h1>
            <p className="text-sm sm:text-base font-medium text-white/75 tracking-wide">
              Sarana Absensi, Aspirasi &amp; Informasi
            </p>
          </div>

          <p className="text-lg sm:text-2xl font-semibold font-display text-[#B8F500] text-balance">
            Terhubung Lebih Dekat, Bekerja Lebih Baik.
          </p>

          {session.connected && (
            <p className="text-xs sm:text-sm text-white/80">
              {greeting}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onEnterPortal('beranda')}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#174BFA] hover:bg-[#1442E0] text-white text-sm sm:text-base font-semibold transition-colors min-h-[48px]"
            >
              <span>Masuk ke Beranda</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Quiet Minimal Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
        <span>SAPA · Portal Perusahaan Logistik</span>
        <span>Terhubung Lebih Dekat, Bekerja Lebih Baik</span>
      </footer>
    </div>
  );
};
