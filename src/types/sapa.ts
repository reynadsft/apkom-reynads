export type PageId =
  | 'beranda'
  | 'absensi'
  | 'informasi'
  | 'aspirasi'
  | 'notifikasi'
  | 'admin';

export type AttendanceStatus =
  | 'BELUM_ABSEN'
  | 'SUDAH_CHECKIN'
  | 'ABSENSI_SELESAI'
  | 'IZIN'
  | 'SAKIT'
  | 'CUTI';

export type AttendanceType = 'Hadir' | 'Izin' | 'Sakit' | 'Cuti';

export interface AttachmentFile {
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  employeeId: string;
  employeeName: string;
  division: string;
  type: AttendanceType;
  status: AttendanceStatus;
  checkInTime: string | null; // e.g., "08:04 WIB"
  checkOutTime: string | null; // e.g., "17:12 WIB"
  qrCodePoint?: string;
  notes?: string;
  attachment?: AttachmentFile | null;
  isDemoMode: boolean;
  updatedAt: string;
}

export type DefaultInfoCategory = 'Pengumuman' | 'Kegiatan' | 'Jadwal';

export interface InformationItem {
  id: string;
  title: string;
  category: string;
  publishedAt: string; // YYYY-MM-DD
  eventDate?: string;
  location?: string;
  summary: string;
  content: string;
  imageUrl?: string;
  author: string;
  isPinned?: boolean;
}

export type AspirationCategory =
  | 'Saran'
  | 'Kritik'
  | 'Fasilitas Kerja'
  | 'Lingkungan Kerja'
  | 'Manajemen'
  | 'Lainnya';

export type AspirationStatus =
  | 'Diterima'
  | 'Ditinjau'
  | 'Ditindaklanjuti'
  | 'Selesai';

export interface AspirationItem {
  id: string;
  referenceNumber: string;
  category: AspirationCategory;
  title: string;
  message: string;
  isAnonymous: boolean;
  senderName: string | null;
  senderEmployeeId: string | null;
  attachment?: AttachmentFile | null;
  status: AspirationStatus;
  hrdResponse?: string;
  createdAt: string;
}

export type NotificationCategory =
  | 'Pengumuman'
  | 'Kegiatan'
  | 'Absensi'
  | 'Aspirasi';

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  category: NotificationCategory;
  timestamp: string;
  isRead: boolean;
  targetPage?: PageId;
  relatedId?: string;
}

export interface EmployeeProfile {
  employeeId: string;
  fullName: string;
  email: string;
  division: string;
  roleTitle: string;
  location: string;
  status: 'Aktif' | 'Cuti' | 'Nonaktif';
}

export interface AccountSession {
  connected: boolean;
  provider: 'host-header' | 'firebase-auth' | 'session-profile' | 'none';
  displayName: string | null;
  email: string | null;
  employeeId: string | null;
  division: string | null;
}

export interface BackendStatus {
  mode: 'demo' | 'firebase' | 'supabase';
  databaseConfigured: boolean;
  providerLabel: string;
  notice: string;
}
