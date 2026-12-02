import type { AccountSession, AttendanceStatus } from '../types/sapa';

/**
 * Formats an account display name or email local-part into a clean readable greeting name.
 * Returns null if no connected account identity is available, so the UI falls back to "Halo!".
 */
export function extractAccountGreetingName(session: AccountSession | null): string | null {
  if (!session || !session.connected) {
    return null;
  }

  const rawDisplay = session.displayName?.trim();
  if (rawDisplay) {
    const cleaned = rawDisplay.replace(/\s+/g, ' ').trim();
    const firstWord = cleaned.split(' ')[0];
    if (firstWord && firstWord.length >= 2) {
      return toTitleWord(firstWord);
    }
    return cleaned;
  }

  const rawEmail = session.email?.trim();
  if (rawEmail && rawEmail.includes('@')) {
    const localPart = rawEmail.split('@')[0] ?? '';
    const tokens = localPart
      .split(/[._-]+/)
      .map((part) => part.replace(/\d+/g, '').trim())
      .filter((part) => part.length > 0);

    if (tokens.length > 0) {
      return tokens.slice(0, 2).map(toTitleWord).join(' ');
    }

    const stripped = localPart.replace(/[^a-zA-Z]/g, '');
    if (stripped.length > 0) {
      return toTitleWord(stripped);
    }
  }

  return null;
}

function toTitleWord(word: string): string {
  if (!word) return '';
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function getGreetingText(session: AccountSession | null): string {
  const name = extractAccountGreetingName(session);
  return name ? `Halo, ${name}!` : 'Halo!';
}

const INDONESIAN_DAYS = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatIndonesianDate(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? parseLocalDate(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput || '-');
  const dayName = INDONESIAN_DAYS[d.getDay()] ?? '';
  const day = d.getDate();
  const month = INDONESIAN_MONTHS[d.getMonth()] ?? '';
  const year = d.getFullYear();
  return `${dayName}, ${day} ${month} ${year}`;
}

export function formatShortDate(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? parseLocalDate(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput || '-');
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()] ?? ''} ${d.getFullYear()}`;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatClockWIB(now: Date = new Date()): string {
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} WIB`;
}

export function formatLiveClockWithSeconds(now: Date = new Date()): string {
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss} WIB`;
}

function parseLocalDate(dateStr: string): Date {
  if (!dateStr) return new Date(NaN);
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(dateStr);
}

export function generateAspirationReference(seq?: number): string {
  const year = new Date().getFullYear();
  const code = seq
    ? String(seq).padStart(4, '0')
    : String(Math.floor(1000 + Math.random() * 9000));
  return `ASP-${year}-${code}`;
}

export function getAttendanceStatusMeta(status: AttendanceStatus): {
  label: string;
  description: string;
  badgeBg: string;
  badgeText: string;
  accentColor: string;
} {
  switch (status) {
    case 'SUDAH_CHECKIN':
      return {
        label: 'Sudah Check-in',
        description: 'Kehadiran masuk telah tercatat hari ini.',
        badgeBg: 'bg-[#174BFA]/10',
        badgeText: 'text-[#174BFA]',
        accentColor: '#174BFA',
      };
    case 'ABSENSI_SELESAI':
      return {
        label: 'Absensi Selesai',
        description: 'Check-in dan check-out hari ini telah lengkap.',
        badgeBg: 'bg-[#B8F500]/30',
        badgeText: 'text-[#101735]',
        accentColor: '#16A34A',
      };
    case 'IZIN':
      return {
        label: 'Izin',
        description: 'Pengajuan izin kerja hari ini telah dicatat.',
        badgeBg: 'bg-amber-100',
        badgeText: 'text-amber-900',
        accentColor: '#D97706',
      };
    case 'SAKIT':
      return {
        label: 'Sakit',
        description: 'Keterangan sakit hari ini telah dilaporkan.',
        badgeBg: 'bg-rose-100',
        badgeText: 'text-rose-900',
        accentColor: '#DC2626',
      };
    case 'CUTI':
      return {
        label: 'Cuti',
        description: 'Pengajuan cuti hari ini telah tercatat.',
        badgeBg: 'bg-sky-100',
        badgeText: 'text-sky-900',
        accentColor: '#0284C7',
      };
    case 'BELUM_ABSEN':
    default:
      return {
        label: 'Belum Absen',
        description: 'Silakan lakukan absensi masuk sesuai jadwal kerja.',
        badgeBg: 'bg-[#E9EDF5]',
        badgeText: 'text-[#101735]',
        accentColor: '#64748B',
      };
  }
}
