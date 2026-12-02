import React from 'react';
import {
  ArrowRight,
  Bell,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  FileWarning,
  LogIn,
  MessageSquarePlus,
  UserCheck,
} from 'lucide-react';
import type {
  AccountSession,
  AttendanceRecord,
  InformationItem,
  PageId,
} from '../types/sapa';
import {
  formatIndonesianDate,
  formatShortDate,
  getAttendanceStatusMeta,
  getGreetingText,
} from '../utils/userIdentity';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { SapaLogo } from '../components/SapaLogo';

interface BerandaPageProps {
  session: AccountSession;
  todayRecord: AttendanceRecord | null;
  informationList: InformationItem[];
  unreadCount: number;
  onNavigate: (page: PageId) => void;
  onSelectInfo: (item: InformationItem) => void;
  onOpenAccountModal: () => void;
}

export const BerandaPage: React.FC<BerandaPageProps> = ({
  session,
  todayRecord,
  informationList,
  unreadCount,
  onNavigate,
  onSelectInfo,
  onOpenAccountModal,
}) => {
  const status = todayRecord?.status ?? 'BELUM_ABSEN';
  const statusMeta = getAttendanceStatusMeta(status);
  const greeting = getGreetingText(session);
  const todayLabel = formatIndonesianDate(new Date());
  const topUpdates = informationList.slice(0, 3);

  const renderStatusIcon = () => {
    switch (status) {
      case 'ABSENSI_SELESAI':
        return <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />;
      case 'SUDAH_CHECKIN':
        return <LogIn className="w-5 h-5 text-[#174BFA] shrink-0" />;
      case 'IZIN':
      case 'SAKIT':
      case 'CUTI':
        return <FileWarning className="w-5 h-5 text-amber-600 shrink-0" />;
      default:
        return <Clock className="w-5 h-5 text-[#101735]/60 shrink-0" />;
    }
  };

  const primaryAttendanceLabel =
    status === 'BELUM_ABSEN'
      ? 'Absen Sekarang'
      : status === 'SUDAH_CHECKIN'
        ? 'Check-out Sekarang'
        : 'Lihat Detail Absensi';

  return (
    <div className="space-y-6">
      {/* Deep Navy Welcome Header Card */}
      <section className="relative overflow-hidden rounded-3xl bg-[#101735] text-white p-6 sm:p-8 shadow-sm">
        {/* Subtle SAPA wave curve accent in Electric Blue & Lime Green */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 w-72 h-72 rounded-full bg-[#174BFA]/30 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 -bottom-20 w-56 h-56 rounded-full bg-[#B8F500]/15 blur-2xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="md:hidden">
              <SapaLogo variant="dark" size="sm" />
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-balance">
                {greeting}
              </h2>
              <p className="text-sm sm:text-base text-white/85 mt-1">
                Selamat datang kembali di SAPA 👋
              </p>
            </div>

            <p className="text-xs sm:text-sm text-white/65">
              Terhubung lebih dekat, bekerja lebih baik.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAccountModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-medium text-white transition-colors min-h-[44px]"
            >
              <UserCheck className="w-4 h-4 text-[#B8F500]" />
              <span>
                {session.connected
                  ? session.email || session.displayName
                  : 'Hubungkan Profil Akun'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('notifikasi')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#174BFA] hover:bg-[#1440DB] text-xs sm:text-sm font-semibold text-white transition-colors min-h-[44px]"
            >
              <Bell className="w-4 h-4" />
              <span>Notifikasi</span>
              {unreadCount > 0 && (
                <span className="font-mono tabular-nums text-xs font-bold bg-[#B8F500] text-[#101735] px-1.5 py-0.5 rounded-md">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Primary Row: Attendance Status Card + Quick Action Main Menus */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Attendance Status Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E9EDF5] p-6 sm:p-7 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E9EDF5]">
              <h3 className="text-base sm:text-lg font-bold font-display text-[#101735]">
                Status Absensi Hari Ini
              </h3>
              <span className="text-xs sm:text-sm font-medium text-[#101735]/65 tabular-nums">
                {todayLabel}
              </span>
            </div>

            <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#F5F6FA] flex items-center justify-center shrink-0">
                  {renderStatusIcon()}
                </div>
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${statusMeta.badgeBg} ${statusMeta.badgeText}`}
                  >
                    {statusMeta.label}
                  </span>
                  <p className="text-xs sm:text-sm text-[#101735]/70 mt-1.5">
                    {statusMeta.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Clean Check-in & Check-out Time Split (no nested cards) */}
            <div className="grid grid-cols-2 divide-x divide-[#E9EDF5] border-t border-b border-[#E9EDF5] py-4">
              <div className="pr-4">
                <p className="text-xs text-[#101735]/60 font-medium">Waktu Check-in</p>
                <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#101735] mt-1">
                  {todayRecord?.checkInTime ?? '--:--'}
                </p>
              </div>
              <div className="pl-4 sm:pl-6">
                <p className="text-xs text-[#101735]/60 font-medium">Waktu Check-out</p>
                <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-[#101735] mt-1">
                  {todayRecord?.checkOutTime ?? '--:--'}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#101735]/55">
              {todayRecord?.employeeName
                ? `${todayRecord.employeeName} · ${todayRecord.employeeId}`
                : 'Mode Demo siap digunakan untuk simulasi absensi'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('absensi')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#174BFA] hover:bg-[#1340D8] text-white text-sm font-semibold transition-colors min-h-[44px] w-full sm:w-auto"
            >
              <span>{primaryAttendanceLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Menu Shortcuts: Absensi & Aspirasi */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('absensi')}
            className="group text-left rounded-3xl bg-[#174BFA] text-white p-6 flex items-center justify-between gap-4 hover:bg-[#1442E0] transition-colors shadow-sm min-h-[120px]"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-white/80 text-xs font-medium">
                <CalendarCheck2 className="w-4 h-4 text-[#B8F500]" />
                <span>Menu Utama</span>
              </div>
              <h3 className="text-xl font-bold font-display">Absensi</h3>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                Check-in QR Code kantor, check-out, serta pengajuan izin, sakit, dan cuti.
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('aspirasi')}
            className="group text-left rounded-3xl bg-[#B8F500] text-[#101735] p-6 flex items-center justify-between gap-4 hover:bg-[#ACE500] transition-colors shadow-sm min-h-[120px]"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[#101735]/75 text-xs font-semibold">
                <MessageSquarePlus className="w-4 h-4" />
                <span>Menu Utama</span>
              </div>
              <h3 className="text-xl font-bold font-display">Aspirasi</h3>
              <p className="text-xs sm:text-sm text-[#101735]/85 leading-relaxed">
                Sampaikan kritik, saran, dan masukan lingkungan kerja secara terbuka atau anonim.
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-[#101735]/10 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>
        </div>
      </section>

      {/* Informasi Terbaru Feed (Focused & Uncluttered) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold font-display text-[#101735]">
              Informasi Terbaru
            </h3>
            <p className="text-xs sm:text-sm text-[#101735]/65">
              Pengumuman operasional, kegiatan, dan jadwal perusahaan terkini.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('informasi')}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#174BFA] hover:text-[#101735] transition-colors whitespace-nowrap shrink-0 min-h-[40px] px-2"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {topUpdates.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E9EDF5] p-8 text-center">
            <p className="text-sm font-medium text-[#101735]/70">
              Belum ada informasi perusahaan terbaru saat ini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topUpdates.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-3xl border border-[#E9EDF5] overflow-hidden flex flex-col justify-between shadow-sm hover:border-[#174BFA]/35 transition-colors"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#E9EDF5]">
                    <ImageWithFallback
                      src={item.imageUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#101735]/60 font-medium">
                      <span className="text-[#174BFA] font-semibold">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatShortDate(item.publishedAt)}</span>
                    </div>
                    <h4 className="text-base font-bold font-display text-[#101735] leading-snug line-clamp-2">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#101735]/70 leading-relaxed line-clamp-2">
                      {item.summary}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectInfo(item)}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#174BFA] hover:text-[#101735] transition-colors min-h-[36px]"
                  >
                    <span>Lihat Detail</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
