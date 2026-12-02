import type {
  AccountSession,
  AspirationCategory,
  AspirationItem,
  AspirationStatus,
  AttachmentFile,
  AttendanceRecord,
  AttendanceStatus,
  AttendanceType,
  EmployeeProfile,
  InformationItem,
  NotificationItem,
} from '../types/sapa';
import {
  INITIAL_ASPIRATIONS,
  INITIAL_ATTENDANCE_HISTORY,
  INITIAL_CATEGORIES,
  INITIAL_EMPLOYEES,
  INITIAL_INFORMATION,
  INITIAL_NOTIFICATIONS,
  OFFICE_QR_POINTS,
} from '../data/mockData';
import { formatClockWIB, getTodayIsoDate } from '../utils/userIdentity';

const DEMO_ADMIN_TOKEN = 'sapa-hrd-authorized-session';

let demoSession: AccountSession = {
  connected: false,
  provider: 'none',
  displayName: null,
  email: null,
  employeeId: null,
  division: null,
};

let demoAttendance: AttendanceRecord[] = [...INITIAL_ATTENDANCE_HISTORY];
let demoInformation: InformationItem[] = [...INITIAL_INFORMATION];
let demoCategories: string[] = [...INITIAL_CATEGORIES];
let demoAspirations: AspirationItem[] = [...INITIAL_ASPIRATIONS];
let demoNotifications: NotificationItem[] = [...INITIAL_NOTIFICATIONS];
let demoEmployees: EmployeeProfile[] = [...INITIAL_EMPLOYEES];

export const demoFallbackStore = {
  getBootstrap() {
    const today = getTodayIsoDate();
    const activeEmpId = demoSession.employeeId || 'UJI-COBA';
    const todayRecord =
      demoAttendance.find(
        (item) => item.date === today && item.employeeId === activeEmpId
      ) ||
      demoAttendance.find((item) => item.date === today) ||
      null;

    return {
      session: demoSession,
      todayRecord,
      attendanceHistory: demoAttendance,
      information: demoInformation,
      categories: demoCategories,
      aspirations: demoAspirations,
      notifications: demoNotifications,
      employees: demoEmployees,
    };
  },

  updateSessionProfile(payload: {
    displayName?: string | null;
    email?: string | null;
    employeeId?: string | null;
    division?: string | null;
    clear?: boolean;
  }) {
    if (payload.clear) {
      demoSession = {
        connected: false,
        provider: 'none',
        displayName: null,
        email: null,
        employeeId: null,
        division: null,
      };
      return { session: demoSession };
    }

    const cleanName = payload.displayName?.trim() || '';
    const cleanEmail = payload.email?.trim() || '';
    if (!cleanName && !cleanEmail) {
      throw new Error('Masukkan nama profil terlebih dahulu.');
    }

    demoSession = {
      connected: true,
      provider: 'session-profile',
      displayName: cleanName || null,
      email: cleanEmail || null,
      employeeId: payload.employeeId?.trim() || null,
      division: payload.division?.trim() || null,
    };
    return { session: demoSession };
  },

  submitAttendance(payload: {
    action: 'checkin' | 'checkout' | 'absence';
    date: string;
    employeeId: string;
    employeeName: string;
    division: string;
    type: AttendanceType;
    qrCodePoint?: string;
    notes?: string;
    attachment?: AttachmentFile | null;
  }) {
    const targetDate = payload.date || getTodayIsoDate();
    const cleanEmpId = payload.employeeId.trim() || 'UJI-COBA';
    const cleanEmpName = payload.employeeName.trim() || 'Pengguna Uji Coba';
    const cleanDivision = payload.division.trim() || 'Uji Coba';
    const existingIndex = demoAttendance.findIndex(
      (r) => r.date === targetDate && r.employeeId === cleanEmpId
    );
    const existing = existingIndex >= 0 ? demoAttendance[existingIndex] : null;
    const nowTime = formatClockWIB();

    if (payload.action === 'checkin') {
      if (existing && existing.status !== 'BELUM_ABSEN') {
        throw new Error(
          'Absensi masuk hari ini sudah tercatat. Check-in hanya dapat dilakukan satu kali sehari.'
        );
      }
      const validQr = OFFICE_QR_POINTS.find(
        (q) => q.code === payload.qrCodePoint
      );
      if (!validQr) {
        throw new Error(
          'Kode QR kantor tidak dikenali. Gunakan QR area kantor yang sah atau aktifkan QR Demo.'
        );
      }

      const newRecord: AttendanceRecord = {
        id: `att-${Date.now()}`,
        date: targetDate,
        employeeId: cleanEmpId,
        employeeName: cleanEmpName,
        division: cleanDivision,
        type: 'Hadir',
        status: 'SUDAH_CHECKIN',
        checkInTime: nowTime,
        checkOutTime: null,
        qrCodePoint: validQr.code,
        isDemoMode: true,
        updatedAt: new Date().toISOString(),
      };
      demoAttendance = [newRecord, ...demoAttendance];
      const notification: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Check-in Kehadiran Berhasil',
        description: `Tercatat masuk pukul ${nowTime} di ${validQr.label} (Mode Demo).`,
        category: 'Absensi',
        timestamp: `Hari ini · ${nowTime}`,
        isRead: false,
        targetPage: 'absensi',
      };
      demoNotifications = [notification, ...demoNotifications];
      return { record: newRecord, attendanceHistory: demoAttendance, notification };
    }

    if (payload.action === 'checkout') {
      if (!existing || existing.status !== 'SUDAH_CHECKIN') {
        throw new Error(
          'Check-out hanya dapat dilakukan setelah Anda melakukan check-in hari ini.'
        );
      }
      const updated: AttendanceRecord = {
        ...existing,
        status: 'ABSENSI_SELESAI',
        checkOutTime: nowTime,
        updatedAt: new Date().toISOString(),
      };
      demoAttendance = demoAttendance.map((item, idx) =>
        idx === existingIndex ? updated : item
      );
      const notification: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Absensi Selesai',
        description: `Check-out tercatat pukul ${nowTime}. Terima kasih atas kontribusi Anda hari ini.`,
        category: 'Absensi',
        timestamp: `Hari ini · ${nowTime}`,
        isRead: false,
        targetPage: 'absensi',
      };
      demoNotifications = [notification, ...demoNotifications];
      return { record: updated, attendanceHistory: demoAttendance, notification };
    }

    if (existing && existing.status !== 'BELUM_ABSEN') {
      throw new Error('Status absensi untuk tanggal hari ini sudah tercatat.');
    }
    const cleanType: 'Izin' | 'Sakit' | 'Cuti' =
      payload.type === 'Izin' ||
      payload.type === 'Sakit' ||
      payload.type === 'Cuti'
        ? payload.type
        : 'Izin';
    const statusMap: Record<'Izin' | 'Sakit' | 'Cuti', AttendanceStatus> = {
      Izin: 'IZIN',
      Sakit: 'SAKIT',
      Cuti: 'CUTI',
    };
    if (!payload.notes || payload.notes.trim().length < 5) {
      throw new Error('Mohon isi keterangan alasan minimal 5 karakter.');
    }
    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      date: targetDate,
      employeeId: cleanEmpId,
      employeeName: cleanEmpName,
      division: cleanDivision,
      type: cleanType,
      status: statusMap[cleanType],
      checkInTime: null,
      checkOutTime: null,
      notes: payload.notes.trim(),
      attachment: payload.attachment || null,
      isDemoMode: true,
      updatedAt: new Date().toISOString(),
    };
    demoAttendance = [newRecord, ...demoAttendance];
    const notification: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Pengajuan ${cleanType} Tercatat`,
      description: `Status ${cleanType} untuk ${cleanEmpName} telah dicatat pada sesi demo.`,
      category: 'Absensi',
      timestamp: `Hari ini · ${nowTime}`,
      isRead: false,
      targetPage: 'absensi',
    };
    demoNotifications = [notification, ...demoNotifications];
    return { record: newRecord, attendanceHistory: demoAttendance, notification };
  },

  submitAspiration(payload: {
    category: AspirationCategory;
    title: string;
    message: string;
    isAnonymous: boolean;
    senderName?: string | null;
    senderEmployeeId?: string | null;
    attachment?: AttachmentFile | null;
  }) {
    if (payload.title.trim().length < 4) {
      throw new Error('Judul aspirasi wajib diisi minimal 4 karakter.');
    }
    if (payload.message.trim().length < 10) {
      throw new Error('Isi pesan aspirasi wajib diisi minimal 10 karakter.');
    }
    if (!payload.isAnonymous && !payload.senderName?.trim()) {
      throw new Error(
        'Nama pengirim wajib diisi jika tidak mengirim secara anonim.'
      );
    }

    const refNum = `ASP-${new Date().getFullYear()}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;
    const aspiration: AspirationItem = {
      id: `asp-${Date.now()}`,
      referenceNumber: refNum,
      category: payload.category || 'Saran',
      title: payload.title.trim(),
      message: payload.message.trim(),
      isAnonymous: payload.isAnonymous,
      senderName: payload.isAnonymous ? null : payload.senderName!.trim(),
      senderEmployeeId:
        payload.isAnonymous || !payload.senderEmployeeId
          ? null
          : payload.senderEmployeeId.trim(),
      attachment: payload.attachment || null,
      status: 'Diterima',
      createdAt: new Date().toISOString(),
    };
    demoAspirations = [aspiration, ...demoAspirations];

    const notification: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Aspirasi Terkirim (${refNum})`,
      description: `Aspirasi "${aspiration.title}" telah diterima dengan status Diterima.`,
      category: 'Aspirasi',
      timestamp: `Hari ini · ${formatClockWIB()}`,
      isRead: false,
      targetPage: 'aspirasi',
    };
    demoNotifications = [notification, ...demoNotifications];
    return { aspiration, notification };
  },

  markNotificationRead(id: string | 'all') {
    if (id === 'all') {
      demoNotifications = demoNotifications.map((n) => ({ ...n, isRead: true }));
    } else {
      demoNotifications = demoNotifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
    }
    return { notifications: demoNotifications };
  },

  verifyAdminAccess(accessCode: string) {
    if (accessCode.trim() === 'HRD2026') {
      return { authorized: true, token: DEMO_ADMIN_TOKEN };
    }
    throw new Error('Kode akses HRD tidak sesuai.');
  },

  createInformation(payload: Omit<InformationItem, 'id'>) {
    const newInfo: InformationItem = {
      ...payload,
      id: `info-${Date.now()}`,
    };
    demoInformation = [newInfo, ...demoInformation];
    const notification: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `${newInfo.category}: ${newInfo.title}`,
      description: newInfo.summary,
      category: newInfo.category === 'Kegiatan' ? 'Kegiatan' : 'Pengumuman',
      timestamp: `Hari ini · ${formatClockWIB()}`,
      isRead: false,
      targetPage: 'informasi',
      relatedId: newInfo.id,
    };
    demoNotifications = [notification, ...demoNotifications];
    return { information: demoInformation, notification };
  },

  deleteInformation(id: string) {
    demoInformation = demoInformation.filter((item) => item.id !== id);
    return { information: demoInformation };
  },

  addCategory(name: string) {
    const clean = name.trim();
    if (clean && !demoCategories.includes(clean)) {
      demoCategories = [...demoCategories, clean];
    }
    return { categories: demoCategories };
  },

  updateAspirationStatus(
    id: string,
    status: AspirationStatus,
    hrdResponse?: string
  ) {
    const target = demoAspirations.find((a) => a.id === id);
    if (!target) {
      throw new Error('Data aspirasi tidak ditemukan.');
    }
    demoAspirations = demoAspirations.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            hrdResponse:
              typeof hrdResponse === 'string'
                ? hrdResponse.trim()
                : item.hrdResponse,
          }
        : item
    );
    const notification: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Pembaruan Aspirasi ${target.referenceNumber}`,
      description: `Status aspirasi "${target.title}" diperbarui menjadi ${status}.`,
      category: 'Aspirasi',
      timestamp: `Hari ini · ${formatClockWIB()}`,
      isRead: false,
      targetPage: 'aspirasi',
    };
    demoNotifications = [notification, ...demoNotifications];
    return { aspirations: demoAspirations, notification };
  },

  upsertEmployee(employee: EmployeeProfile) {
    const exists = demoEmployees.some(
      (e) => e.employeeId === employee.employeeId
    );
    if (exists) {
      demoEmployees = demoEmployees.map((e) =>
        e.employeeId === employee.employeeId ? employee : e
      );
    } else {
      demoEmployees = [employee, ...demoEmployees];
    }
    return { employees: demoEmployees };
  },
};
