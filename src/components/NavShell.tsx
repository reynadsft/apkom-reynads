import React from 'react';
import {
  Bell,
  CalendarCheck2,
  Compass,
  Home,
  MessageSquarePlus,
  Newspaper,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import type { AccountSession, PageId } from '../types/sapa';
import { extractAccountGreetingName, formatIndonesianDate } from '../utils/userIdentity';
import { SapaLogo } from './SapaLogo';

interface NavShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  session: AccountSession;
  unreadCount: number;
  isAdminAuthorized: boolean;
  onOpenAccountModal: () => void;
  onOpenAdminGate: () => void;
  onReturnToLanding: () => void;
  children: React.ReactNode;
}

const PRIMARY_NAV: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'absensi', label: 'Absensi', icon: CalendarCheck2 },
  { id: 'informasi', label: 'Informasi', icon: Newspaper },
  { id: 'aspirasi', label: 'Aspirasi', icon: MessageSquarePlus },
];

const PAGE_TITLES: Record<PageId, string> = {
  beranda: 'Beranda',
  absensi: 'Absensi Karyawan',
  informasi: 'Informasi Perusahaan',
  aspirasi: 'Aspirasi & Masukan',
  notifikasi: 'Pusat Notifikasi',
  admin: 'Dashboard Admin HRD',
};

export const NavShell: React.FC<NavShellProps> = ({
  activePage,
  onNavigate,
  session,
  unreadCount,
  isAdminAuthorized,
  onOpenAccountModal,
  onOpenAdminGate,
  onReturnToLanding,
  children,
}) => {
  const accountName = extractAccountGreetingName(session);
  const todayLabel = formatIndonesianDate(new Date());

  const handleAdminNav = () => {
    if (isAdminAuthorized) {
      onNavigate('admin');
    } else {
      onOpenAdminGate();
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#101735] flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-68 md:flex-col md:fixed md:inset-y-0 bg-[#101735] text-white z-30">
        <div className="px-6 py-6 border-b border-white/10">
          <button
            type="button"
            onClick={onReturnToLanding}
            title="Kembali ke Halaman Utama SAPA"
            className="text-left focus-visible:outline-2 focus-visible:outline-[#B8F500] rounded-lg"
          >
            <SapaLogo variant="dark" showSubtitle size="md" />
          </button>
        </div>

        <nav aria-label="Navigasi Utama" className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] ${
                  isActive
                    ? 'bg-[#174BFA] text-white font-semibold'
                    : 'text-white/75 hover:text-white hover:bg-white/8'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#B8F500]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-white/10 space-y-1.5">
            <button
              type="button"
              onClick={() => onNavigate('notifikasi')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] ${
                activePage === 'notifikasi'
                  ? 'bg-[#174BFA] text-white font-semibold'
                  : 'text-white/75 hover:text-white hover:bg-white/8'
              }`}
            >
              <span className="flex items-center gap-3">
                <Bell
                  className={`w-5 h-5 shrink-0 ${
                    activePage === 'notifikasi' ? 'text-[#B8F500]' : ''
                  }`}
                />
                <span>Notifikasi</span>
              </span>
              {unreadCount > 0 && (
                <span className="text-xs font-mono tabular-nums font-semibold text-[#101735] bg-[#B8F500] px-2 py-0.5 rounded-md">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onReturnToLanding}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/75 hover:text-white hover:bg-white/8 transition-colors whitespace-nowrap min-h-[44px]"
            >
              <Compass className="w-5 h-5 shrink-0" />
              <span>Halaman Utama</span>
            </button>
          </div>
        </nav>

        {/* Discreet HRD Admin Portal entry separated from regular employee menus */}
        <div className="p-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleAdminNav}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold transition-colors min-h-[44px] ${
              activePage === 'admin'
                ? 'bg-[#B8F500] text-[#101735]'
                : 'bg-white/6 text-white/80 hover:bg-white/12 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Dashboard Admin HRD</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 md:pl-64 lg:pl-68 flex flex-col min-h-screen">
        {/* Desktop Top Header Bar (Strict 3-Zone Contract) */}
        <header className="hidden md:flex items-center justify-between gap-8 h-16 px-8 bg-white border-b border-[#E9EDF5] sticky top-0 z-20">
          {/* Zone 1: Current View Title */}
          <h1 className="text-base font-bold font-display text-[#101735] whitespace-nowrap shrink-0">
            {PAGE_TITLES[activePage]}
          </h1>

          {/* Zone 2: Clean Date & Employee Context */}
          <div className="flex items-center gap-6 text-xs text-[#101735]/65 whitespace-nowrap">
            <span className="tabular-nums">{todayLabel}</span>
            <span aria-hidden="true">·</span>
            <span>Portal Internal Perusahaan Logistik</span>
          </div>

          {/* Zone 3: Notification & Connected Account Profile */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('notifikasi')}
              aria-label={`Buka notifikasi (${unreadCount} belum dibaca)`}
              className="relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[#E9EDF5] text-[#101735] hover:bg-[#F5F6FA] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#174BFA] text-white text-[10px] font-mono tabular-nums font-semibold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAccountModal}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] hover:bg-[#E9EDF5] text-xs font-semibold text-[#101735] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <UserCircle2 className="w-4 h-4 text-[#174BFA] shrink-0" />
              <span className="max-w-[140px] truncate">
                {accountName ?? 'Hubungkan Akun'}
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Compact Top Header (52px) */}
        <header className="md:hidden sticky top-0 z-30 h-14 px-4 bg-[#101735] text-white flex items-center justify-between">
          <button
            type="button"
            onClick={onReturnToLanding}
            aria-label="Kembali ke Halaman Utama SAPA"
            className="focus-visible:outline-2 focus-visible:outline-[#B8F500] rounded-lg"
          >
            <SapaLogo variant="dark" size="sm" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAccountModal}
              aria-label="Profil akun terhubung"
              className="min-w-[40px] min-h-[40px] px-2.5 flex items-center gap-1.5 rounded-xl bg-white/10 text-xs font-medium text-white hover:bg-white/15 transition-colors"
            >
              <UserCircle2 className="w-4 h-4 text-[#B8F500]" />
              {accountName && (
                <span className="max-w-[84px] truncate">{accountName}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('notifikasi')}
              aria-label="Buka notifikasi"
              className="relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/15 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#B8F500] text-[#101735] text-[10px] font-mono tabular-nums font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleAdminNav}
              aria-label="Dashboard Admin HRD"
              title="Dashboard Admin HRD"
              className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-colors ${
                activePage === 'admin'
                  ? 'bg-[#B8F500] text-[#101735]'
                  : 'bg-white/10 text-white/80 hover:bg-white/15'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10">
          {children}
        </main>

        {/* Mobile Fixed Bottom Navigation (64px) */}
        <nav
          aria-label="Navigasi Bawah Mobile"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#E9EDF5] grid grid-cols-4 items-center px-2"
        >
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors ${
                  isActive
                    ? 'text-[#174BFA] font-semibold'
                    : 'text-[#101735]/60 hover:text-[#101735]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] mt-0.5 whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
