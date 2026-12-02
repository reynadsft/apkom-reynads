import React, { useMemo, useState } from 'react';
import {
  Bell,
  CalendarCheck2,
  CheckCheck,
  Megaphone,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import type { NotificationCategory, NotificationItem, PageId } from '../types/sapa';

interface NotifikasiPageProps {
  notifications: NotificationItem[];
  onMarkRead: (id: string | 'all') => Promise<void>;
  onOpenTarget: (notif: NotificationItem) => void;
}

const FILTER_TABS: ('Semua' | NotificationCategory)[] = [
  'Semua',
  'Pengumuman',
  'Kegiatan',
  'Absensi',
  'Aspirasi',
];

export const NotifikasiPage: React.FC<NotifikasiPageProps> = ({
  notifications,
  onMarkRead,
  onOpenTarget,
}) => {
  const [filter, setFilter] = useState<'Semua' | NotificationCategory>('Semua');

  const filtered = useMemo(() => {
    if (filter === 'Semua') return notifications;
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const renderIcon = (cat: NotificationCategory) => {
    switch (cat) {
      case 'Absensi':
        return <CalendarCheck2 className="w-5 h-5 text-[#174BFA]" />;
      case 'Kegiatan':
        return <Sparkles className="w-5 h-5 text-[#101735]" />;
      case 'Aspirasi':
        return <MessageSquare className="w-5 h-5 text-[#16A34A]" />;
      case 'Pengumuman':
      default:
        return <Megaphone className="w-5 h-5 text-[#174BFA]" />;
    }
  };

  const getTargetLabel = (target?: PageId) => {
    switch (target) {
      case 'absensi':
        return 'Buka Absensi';
      case 'informasi':
        return 'Lihat Informasi';
      case 'aspirasi':
        return 'Lihat Aspirasi';
      default:
        return 'Buka';
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-3xl border border-[#E9EDF5] p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold font-display text-[#101735]">
              Notifikasi &amp; Pengingat
            </h2>
            <p className="text-xs sm:text-sm text-[#101735]/65 mt-1">
              Pembaruan pengumuman, agenda kegiatan, pengingat absensi, dan status aspirasi.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => onMarkRead('all')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5F6FA] hover:bg-[#E9EDF5] text-xs font-semibold text-[#101735] transition-colors min-h-[42px] self-start sm:self-center"
            >
              <CheckCheck className="w-4 h-4 text-[#174BFA]" />
              <span>Tandai Semua Dibaca</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors min-h-[40px] ${
                  active
                    ? 'bg-[#174BFA] text-white'
                    : 'bg-[#F5F6FA] text-[#101735]/75 hover:bg-[#E9EDF5]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-[#E9EDF5] shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Bell className="w-8 h-8 text-[#101735]/30 mx-auto" />
            <p className="text-sm font-semibold text-[#101735]">
              Tidak ada notifikasi pada kategori ini
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E9EDF5]">
            {filtered.map((notif) => (
              <div
                key={notif.id}
                className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-colors ${
                  notif.isRead ? 'bg-white' : 'bg-[#174BFA]/[0.03]'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#F5F6FA] flex items-center justify-center shrink-0">
                    {renderIcon(notif.category)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#101735]/60">
                      <span className="font-bold text-[#174BFA]">
                        {notif.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{notif.timestamp}</span>
                      {!notif.isRead && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-bold text-[#101735]">Baru</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-[#101735]">
                      {notif.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#101735]/70 leading-relaxed">
                      {notif.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-15 sm:pl-0">
                  {!notif.isRead && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(notif.id)}
                      className="px-3.5 py-2 rounded-xl border border-[#E9EDF5] text-xs font-semibold text-[#101735]/75 hover:bg-[#F5F6FA] min-h-[40px]"
                    >
                      Tandai Dibaca
                    </button>
                  )}
                  {notif.targetPage && (
                    <button
                      type="button"
                      onClick={() => onOpenTarget(notif)}
                      className="px-4 py-2 rounded-xl bg-[#174BFA] hover:bg-[#1440DB] text-white text-xs font-semibold transition-colors min-h-[40px]"
                    >
                      {getTargetLabel(notif.targetPage)}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
