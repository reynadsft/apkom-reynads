import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  AccountSession,
  AspirationCategory,
  AspirationItem,
  AspirationStatus,
  AttendanceRecord,
  AttendanceStatus,
  AttendanceType,
  EmployeeProfile,
  InformationItem,
  NotificationItem,
} from './src/types/sapa.ts';
import {
  INITIAL_ASPIRATIONS,
  INITIAL_ATTENDANCE_HISTORY,
  INITIAL_CATEGORIES,
  INITIAL_EMPLOYEES,
  INITIAL_INFORMATION,
  INITIAL_NOTIFICATIONS,
  OFFICE_QR_POINTS,
} from './src/data/mockData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HRD_ADMIN_PIN = process.env.SAPA_HRD_PIN || 'HRD2026';
const ADMIN_SESSION_TOKEN = 'sapa-hrd-authorized-session';

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCurrentTimeWIB(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} WIB`;
}

// In-memory demo store for active server session (not an official production database)
let sessionOverride: AccountSession | null = null;
let attendanceRecords: AttendanceRecord[] = [...INITIAL_ATTENDANCE_HISTORY];
let informationItems: InformationItem[] = [...INITIAL_INFORMATION];
let categories: string[] = [...INITIAL_CATEGORIES];
let aspirations: AspirationItem[] = [...INITIAL_ASPIRATIONS];
let notifications: NotificationItem[] = [...INITIAL_NOTIFICATIONS];
let employees: EmployeeProfile[] = [...INITIAL_EMPLOYEES];

function resolveAccountSession(req: express.Request): AccountSession {
  if (sessionOverride) {
    return sessionOverride;
  }

  const headerEmailRaw =
    (req.headers['x-goog-authenticated-user-email'] as string | undefined) ||
    (req.headers['x-forwarded-email'] as string | undefined) ||
    (req.headers['x-user-email'] as string | undefined) ||
    process.env.SAPA_USER_EMAIL ||
    '';

  const headerNameRaw =
    (req.headers['x-user-name'] as string | undefined) ||
    process.env.SAPA_USER_DISPLAY_NAME ||
    '';

  const cleanedEmail = headerEmailRaw.replace(/^accounts\.google\.com:/, '').trim();
  const cleanedName = headerNameRaw.trim();

  if (cleanedName || cleanedEmail) {
    const matchedEmployee = employees.find(
      (emp) => emp.email.toLowerCase() === cleanedEmail.toLowerCase()
    );
    return {
      connected: true,
      provider: 'host-header',
      displayName: cleanedName || matchedEmployee?.fullName || null,
      email: cleanedEmail || null,
      employeeId: matchedEmployee?.employeeId || null,
      division: matchedEmployee?.division || null,
    };
  }

  return {
    connected: false,
    provider: 'none',
    displayName: null,
    email: null,
    employeeId: null,
    division: null,
  };
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const token = req.headers['x-admin-token'];
  if (token !== ADMIN_SESSION_TOKEN) {
    res.status(403).json({
      error: 'Akses ditolak. Verifikasi otoritas HRD Admin diperlukan.',
    });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/bootstrap', (req, res) => {
    const session = resolveAccountSession(req);
    const today = getTodayDateString();
    const activeEmpId = session.employeeId || 'UJI-COBA';
    const todayRecord =
      attendanceRecords.find(
        (item) => item.date === today && item.employeeId === activeEmpId
      ) ||
      attendanceRecords.find((item) => item.date === today) ||
      null;

    res.json({
      session,
      todayRecord,
      attendanceHistory: attendanceRecords,
      information: informationItems,
      categories,
      aspirations,
      notifications,
      employees,
    });
  });

  app.post('/api/session', (req, res) => {
    const { displayName, email, employeeId, division, clear } = req.body ?? {};
    if (clear) {
      sessionOverride = {
        connected: false,
        provider: 'none',
        displayName: null,
        email: null,
        employeeId: null,
        division: null,
      };
      res.json({ session: sessionOverride });
      return;
    }

    const cleanName = typeof displayName === 'string' ? displayName.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    if (!cleanName && !cleanEmail) {
      res.status(400).json({
        error: 'Masukkan nama profil atau alamat email akun terlebih dahulu.',
      });
      return;
    }

    sessionOverride = {
      connected: true,
      provider: 'session-profile',
      displayName: cleanName || null,
      email: cleanEmail || null,
      employeeId: typeof employeeId === 'string' && employeeId.trim() ? employeeId.trim() : null,
      division: typeof division === 'string' && division.trim() ? division.trim() : null,
    };

    res.json({ session: sessionOverride });
  });

  app.post('/api/attendance', (req, res) => {
    const {
      action,
      date,
      employeeId,
      employeeName,
      division,
      type,
      qrCodePoint,
      notes,
      attachment,
    } = req.body ?? {};

    const targetDate = typeof date === 'string' && date ? date : getTodayDateString();
    const cleanEmpId =
      typeof employeeId === 'string' && employeeId.trim()
        ? employeeId.trim()
        : 'UJI-COBA';
    const cleanEmpName =
      typeof employeeName === 'string' && employeeName.trim()
        ? employeeName.trim()
        : 'Pengguna Uji Coba';
    const cleanDivision =
      typeof division === 'string' && division.trim()
        ? division.trim()
        : 'Uji Coba / Penilaian';

    const existingIndex = attendanceRecords.findIndex(
      (r) => r.date === targetDate && r.employeeId === cleanEmpId
    );
    const existing = existingIndex >= 0 ? attendanceRecords[existingIndex] : null;
    const nowTime = getCurrentTimeWIB();

    if (action === 'checkin') {
      if (existing && existing.status !== 'BELUM_ABSEN') {
        res.status(409).json({
          error: 'Absensi masuk hari ini sudah tercatat. Check-in hanya dapat dilakukan satu kali sehari.',
        });
        return;
      }

      const validQr = OFFICE_QR_POINTS.find((q) => q.code === qrCodePoint);
      if (!validQr) {
        res.status(400).json({
          error: 'Kode QR kantor tidak dikenali. Gunakan QR area kantor yang sah atau aktifkan QR Demo.',
        });
        return;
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

      attendanceRecords = [newRecord, ...attendanceRecords];
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Check-in Kehadiran Berhasil',
        description: `Tercatat masuk pukul ${nowTime} di ${validQr.label} (Mode Demo).`,
        category: 'Absensi',
        timestamp: `Hari ini · ${nowTime}`,
        isRead: false,
        targetPage: 'absensi',
      };
      notifications = [notif, ...notifications];

      res.json({
        record: newRecord,
        attendanceHistory: attendanceRecords,
        notification: notif,
      });
      return;
    }

    if (action === 'checkout') {
      if (!existing || existing.status !== 'SUDAH_CHECKIN') {
        res.status(400).json({
          error: 'Check-out hanya dapat dilakukan setelah Anda melakukan check-in hari ini.',
        });
        return;
      }

      const updated: AttendanceRecord = {
        ...existing,
        status: 'ABSENSI_SELESAI',
        checkOutTime: nowTime,
        updatedAt: new Date().toISOString(),
      };

      attendanceRecords = attendanceRecords.map((item, idx) =>
        idx === existingIndex ? updated : item
      );

      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Absensi Selesai',
        description: `Check-out tercatat pukul ${nowTime}. Terima kasih atas kontribusi Anda hari ini.`,
        category: 'Absensi',
        timestamp: `Hari ini · ${nowTime}`,
        isRead: false,
        targetPage: 'absensi',
      };
      notifications = [notif, ...notifications];

      res.json({
        record: updated,
        attendanceHistory: attendanceRecords,
        notification: notif,
      });
      return;
    }

    if (action === 'absence') {
      if (existing && existing.status !== 'BELUM_ABSEN') {
        res.status(409).json({
          error: 'Status absensi untuk tanggal hari ini sudah tercatat.',
        });
        return;
      }

      const cleanType: 'Izin' | 'Sakit' | 'Cuti' =
        type === 'Izin' || type === 'Sakit' || type === 'Cuti' ? type : 'Izin';
      const statusMap: Record<'Izin' | 'Sakit' | 'Cuti', AttendanceStatus> = {
        Izin: 'IZIN',
        Sakit: 'SAKIT',
        Cuti: 'CUTI',
      };

      if (typeof notes !== 'string' || notes.trim().length < 5) {
        res.status(400).json({
          error: 'Mohon isi keterangan alasan minimal 5 karakter.',
        });
        return;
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
        notes: notes.trim(),
        attachment: attachment || null,
        isDemoMode: true,
        updatedAt: new Date().toISOString(),
      };

      attendanceRecords = [newRecord, ...attendanceRecords];
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: `Pengajuan ${cleanType} Tercatat`,
        description: `Status ${cleanType} untuk ${cleanEmpName} telah dicatat pada sesi demo.`,
        category: 'Absensi',
        timestamp: `Hari ini · ${nowTime}`,
        isRead: false,
        targetPage: 'absensi',
      };
      notifications = [notif, ...notifications];

      res.json({
        record: newRecord,
        attendanceHistory: attendanceRecords,
        notification: notif,
      });
      return;
    }

    res.status(400).json({ error: 'Aksi absensi tidak valid.' });
  });

  app.post('/api/aspirations', (req, res) => {
    const {
      category,
      title,
      message,
      isAnonymous,
      senderName,
      senderEmployeeId,
      attachment,
    } = req.body ?? {};

    if (typeof title !== 'string' || title.trim().length < 4) {
      res.status(400).json({
        error: 'Judul aspirasi wajib diisi minimal 4 karakter.',
      });
      return;
    }

    if (typeof message !== 'string' || message.trim().length < 10) {
      res.status(400).json({
        error: 'Isi pesan aspirasi wajib diisi minimal 10 karakter.',
      });
      return;
    }

    const anonymous = Boolean(isAnonymous);
    if (!anonymous && (!senderName || !String(senderName).trim())) {
      res.status(400).json({
        error: 'Nama pengirim wajib diisi jika tidak mengirim secara anonim.',
      });
      return;
    }

    const refNum = `ASP-${new Date().getFullYear()}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;

    const newAspiration: AspirationItem = {
      id: `asp-${Date.now()}`,
      referenceNumber: refNum,
      category: (category as AspirationCategory) || 'Saran',
      title: title.trim(),
      message: message.trim(),
      isAnonymous: anonymous,
      // Explicitly strip identity when anonymous
      senderName: anonymous ? null : String(senderName).trim(),
      senderEmployeeId:
        anonymous || !senderEmployeeId ? null : String(senderEmployeeId).trim(),
      attachment: attachment || null,
      status: 'Diterima',
      createdAt: new Date().toISOString(),
    };

    aspirations = [newAspiration, ...aspirations];

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Aspirasi Terkirim (${refNum})`,
      description: `Aspirasi "${newAspiration.title}" telah diterima dengan status Diterima.`,
      category: 'Aspirasi',
      timestamp: `Hari ini · ${getCurrentTimeWIB()}`,
      isRead: false,
      targetPage: 'aspirasi',
    };
    notifications = [notif, ...notifications];

    res.json({ aspiration: newAspiration, notification: notif });
  });

  app.post('/api/notifications/read', (req, res) => {
    const { id } = req.body ?? {};
    if (id === 'all') {
      notifications = notifications.map((n) => ({ ...n, isRead: true }));
    } else if (typeof id === 'string') {
      notifications = notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
    }
    res.json({ notifications });
  });

  app.post('/api/admin/verify', (req, res) => {
    const { accessCode } = req.body ?? {};
    if (typeof accessCode === 'string' && accessCode.trim() === HRD_ADMIN_PIN) {
      res.json({ authorized: true, token: ADMIN_SESSION_TOKEN });
      return;
    }
    res.status(401).json({
      error: 'Kode akses HRD tidak sesuai. Periksa kembali kredensial admin.',
    });
  });

  app.post('/api/admin/information', requireAdmin, (req, res) => {
    const { title, category, publishedAt, eventDate, location, summary, content, imageUrl, author } =
      req.body ?? {};
    if (!title || !summary || !content) {
      res.status(400).json({
        error: 'Judul, ringkasan, dan isi informasi wajib dilengkapi.',
      });
      return;
    }

    const newInfo: InformationItem = {
      id: `info-${Date.now()}`,
      title: String(title).trim(),
      category: String(category || 'Pengumuman').trim(),
      publishedAt: publishedAt || getTodayDateString(),
      eventDate: eventDate ? String(eventDate).trim() : undefined,
      location: location ? String(location).trim() : undefined,
      summary: String(summary).trim(),
      content: String(content).trim(),
      imageUrl: imageUrl || '/src/assets/images/logistics_fleet_warehouse_1796199449498.jpg',
      author: String(author || 'HRD & Manajemen SAPA').trim(),
    };

    informationItems = [newInfo, ...informationItems];
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `${newInfo.category}: ${newInfo.title}`,
      description: newInfo.summary,
      category: newInfo.category === 'Kegiatan' ? 'Kegiatan' : 'Pengumuman',
      timestamp: `Hari ini · ${getCurrentTimeWIB()}`,
      isRead: false,
      targetPage: 'informasi',
      relatedId: newInfo.id,
    };
    notifications = [notif, ...notifications];

    res.json({ information: informationItems, notification: notif });
  });

  app.delete('/api/admin/information/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    informationItems = informationItems.filter((item) => item.id !== id);
    res.json({ information: informationItems });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const { name } = req.body ?? {};
    const clean = typeof name === 'string' ? name.trim() : '';
    if (!clean) {
      res.status(400).json({ error: 'Nama kategori tidak boleh kosong.' });
      return;
    }
    if (!categories.includes(clean)) {
      categories = [...categories, clean];
    }
    res.json({ categories });
  });

  app.patch('/api/admin/aspirations/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const { status, hrdResponse } = req.body ?? {};
    const target = aspirations.find((a) => a.id === id);
    if (!target) {
      res.status(404).json({ error: 'Data aspirasi tidak ditemukan.' });
      return;
    }

    const updatedStatus: AspirationStatus = status || target.status;
    aspirations = aspirations.map((item) =>
      item.id === id
        ? {
            ...item,
            status: updatedStatus,
            hrdResponse:
              typeof hrdResponse === 'string' ? hrdResponse.trim() : item.hrdResponse,
          }
        : item
    );

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Pembaruan Aspirasi ${target.referenceNumber}`,
      description: `Status aspirasi "${target.title}" diperbarui menjadi ${updatedStatus}.`,
      category: 'Aspirasi',
      timestamp: `Hari ini · ${getCurrentTimeWIB()}`,
      isRead: false,
      targetPage: 'aspirasi',
    };
    notifications = [notif, ...notifications];

    res.json({ aspirations, notification: notif });
  });

  app.post('/api/admin/employees', requireAdmin, (req, res) => {
    const emp = req.body as EmployeeProfile;
    if (!emp?.employeeId || !emp?.fullName || !emp?.email) {
      res.status(400).json({
        error: 'ID Karyawan, Nama Lengkap, dan Email wajib diisi.',
      });
      return;
    }
    const exists = employees.some((e) => e.employeeId === emp.employeeId);
    if (exists) {
      employees = employees.map((e) =>
        e.employeeId === emp.employeeId ? emp : e
      );
    } else {
      employees = [emp, ...employees];
    }
    res.json({ employees });
  });

  const distPath = path.resolve(__dirname, 'dist');
  const isProd =
    process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start' ||
    Boolean(process.env.K_SERVICE);

  if (!isProd) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch {
      if (fs.existsSync(distPath)) {
        app.use(express.static(distPath));
        app.get('*', (_req, res) => {
          res.sendFile(path.join(distPath, 'index.html'));
        });
      }
    }
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SAPA Portal running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
