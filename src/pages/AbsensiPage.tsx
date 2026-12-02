import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Info,
  LogIn,
  LogOut,
  Paperclip,
  QrCode,
  Upload,
  X,
} from 'lucide-react';
import type {
  AccountSession,
  AttachmentFile,
  AttendanceRecord,
  AttendanceType,
  BackendStatus,
} from '../types/sapa';
import { OFFICE_QR_POINTS } from '../data/mockData';
import {
  formatIndonesianDate,
  formatLiveClockWithSeconds,
  formatShortDate,
  getAttendanceStatusMeta,
  getTodayIsoDate,
} from '../utils/userIdentity';

interface AbsensiPageProps {
  session: AccountSession;
  todayRecord: AttendanceRecord | null;
  attendanceHistory: AttendanceRecord[];
  backendStatus: BackendStatus;
  onSubmitAttendance: (payload: {
    action: 'checkin' | 'checkout' | 'absence';
    date: string;
    employeeId: string;
    employeeName: string;
    division: string;
    type: AttendanceType;
    qrCodePoint?: string;
    notes?: string;
    attachment?: AttachmentFile | null;
  }) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
}

const ATTENDANCE_TYPES: AttendanceType[] = ['Hadir', 'Izin', 'Sakit', 'Cuti'];

const MONTH_NAMES = [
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

export const AbsensiPage: React.FC<AbsensiPageProps> = ({
  session,
  todayRecord,
  attendanceHistory,
  backendStatus,
  onSubmitAttendance,
  onNotify,
}) => {
  const [now, setNow] = useState<Date>(new Date());
  const [selectedType, setSelectedType] = useState<AttendanceType>('Hadir');
  const [employeeId, setEmployeeId] = useState(
    todayRecord?.employeeId || session.employeeId || ''
  );
  const [employeeName, setEmployeeName] = useState(
    todayRecord?.employeeName || session.displayName || ''
  );
  const [division, setDivision] = useState(
    todayRecord?.division || session.division || 'Operasional Logistik'
  );

  const [selectedQr, setSelectedQr] = useState<string>(OFFICE_QR_POINTS[0].code);
  const [manualQrInput, setManualQrInput] = useState<string>(
    OFFICE_QR_POINTS[0].code
  );
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [notes, setNotes] = useState('');
  const [attachment, setAttachment] = useState<AttachmentFile | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (session.displayName && !employeeName) {
      setEmployeeName(session.displayName);
    }
    if (session.employeeId && !employeeId) {
      setEmployeeId(session.employeeId);
    }
    if (session.division && !division) {
      setDivision(session.division);
    }
  }, [session, employeeName, employeeId, division]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Kamera perangkat tidak tersedia di peramban ini. Gunakan Mode Demo QR Kantor di bawah.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraError(
        'Izin kamera tidak diberikan atau perangkat tidak memiliki kamera. Anda tetap dapat memvalidasi absensi menggunakan QR Demo Kantor.'
      );
      setCameraActive(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      onNotify(
        'error',
        'Ukuran berkas terlalu besar',
        'Maksimal ukuran foto atau dokumen pendukung adalah 3 MB.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl:
          typeof reader.result === 'string' && file.type.startsWith('image/')
            ? reader.result
            : undefined,
      });
    };
    reader.readAsDataURL(file);
  };

  const todayIso = getTodayIsoDate(now);
  const currentStatus = todayRecord?.status ?? 'BELUM_ABSEN';
  const statusMeta = getAttendanceStatusMeta(currentStatus);

  const resolvedEmployeeId = employeeId.trim() || 'UJI-COBA';
  const resolvedEmployeeName = employeeName.trim() || 'Pengguna Uji Coba';

  const validateEmployeeFields = (): boolean => {
    if (!employeeName.trim()) {
      setEmployeeName('Pengguna Uji Coba');
      if (!employeeId.trim()) setEmployeeId('UJI-COBA');
    }
    return true;
  };

  const handleCheckIn = async () => {
    if (!validateEmployeeFields()) return;
    setSubmitting(true);
    try {
      await onSubmitAttendance({
        action: 'checkin',
        date: todayIso,
        employeeId: resolvedEmployeeId,
        employeeName: resolvedEmployeeName,
        division: division.trim() || 'Uji Coba / Penilaian',
        type: 'Hadir',
        qrCodePoint: manualQrInput.trim() || selectedQr,
      });
      stopCamera();
    } catch {
      // Error toast is handled in App.tsx
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    if (!validateEmployeeFields()) return;
    setSubmitting(true);
    try {
      await onSubmitAttendance({
        action: 'checkout',
        date: todayIso,
        employeeId: resolvedEmployeeId,
        employeeName: resolvedEmployeeName,
        division: division.trim() || 'Uji Coba / Penilaian',
        type: 'Hadir',
      });
    } catch {
      // Error toast is handled in App.tsx
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmployeeFields()) return;
    if (notes.trim().length < 5) {
      onNotify(
        'error',
        'Keterangan Belum Lengkap',
        'Mohon tuliskan alasan izin, sakit, atau cuti minimal 5 karakter.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitAttendance({
        action: 'absence',
        date: todayIso,
        employeeId: resolvedEmployeeId,
        employeeName: resolvedEmployeeName,
        division: division.trim() || 'Uji Coba / Penilaian',
        type: selectedType,
        notes: notes.trim(),
        attachment,
      });
      setNotes('');
      setAttachment(null);
    } catch {
      // Error toast is handled in App.tsx
    } finally {
      setSubmitting(false);
    }
  };

  // Calendar computation
  const year = calendarMonth.getFullYear();
  const monthIdx = calendarMonth.getMonth();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const firstDayOffset = new Date(year, monthIdx, 1).getDay(); // 0=Min

  const historyByDate = new Map<string, AttendanceRecord>();
  attendanceHistory.forEach((rec) => {
    if (!historyByDate.has(rec.date)) {
      historyByDate.set(rec.date, rec);
    }
  });

  return (
    <div className="space-y-6">
      {/* Live Clock & Today's Status Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-[#101735] text-white rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-white/70">Waktu Kantor Saat Ini</p>
            <p className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums tracking-tight text-[#B8F500] mt-2">
              {formatLiveClockWithSeconds(now)}
            </p>
            <p className="text-sm text-white/85 mt-1.5">
              {formatIndonesianDate(now)}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-white/15 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#B8F500] mt-0.5 shrink-0" />
            <p className="text-xs text-white/75 leading-relaxed">
              {backendStatus.notice}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E9EDF5] p-6 sm:p-7 flex flex-col justify-between shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E9EDF5]">
            <div>
              <h2 className="text-lg font-bold font-display text-[#101735]">
                Status Absensi Hari Ini
              </h2>
              <p className="text-xs text-[#101735]/60 mt-0.5">
                Check-in hanya dapat dilakukan 1 kali sehari sebelum check-out.
              </p>
            </div>
            <span
              className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold ${statusMeta.badgeBg} ${statusMeta.badgeText}`}
            >
              {statusMeta.label}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-5">
            <div>
              <p className="text-xs text-[#101735]/60">Check-in</p>
              <p className="text-xl font-bold font-mono tabular-nums text-[#101735] mt-1">
                {todayRecord?.checkInTime ?? '--:--'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#101735]/60">Check-out</p>
              <p className="text-xl font-bold font-mono tabular-nums text-[#101735] mt-1">
                {todayRecord?.checkOutTime ?? '--:--'}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-[#101735]/60">Lokasi / Keterangan</p>
              <p className="text-sm font-semibold text-[#101735] mt-1.5 truncate">
                {todayRecord?.qrCodePoint ||
                  todayRecord?.notes ||
                  'Belum ada catatan'}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E9EDF5] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#101735]/60">
              {currentStatus === 'BELUM_ABSEN'
                ? 'Pilih metode kehadiran dan verifikasi QR kantor di bawah.'
                : currentStatus === 'SUDAH_CHECKIN'
                  ? 'Anda sudah check-in. Klik Check-out saat jam kerja berakhir.'
                  : 'Pencatatan absensi hari ini sudah selesai.'}
            </span>

            {currentStatus === 'SUDAH_CHECKIN' && (
              <button
                type="button"
                onClick={handleCheckOut}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#101735] hover:bg-[#174BFA] text-white text-sm font-semibold transition-colors min-h-[44px] disabled:opacity-60"
              >
                <LogOut className="w-4 h-4 text-[#B8F500]" />
                <span>{submitting ? 'Memproses...' : 'Check-out Sekarang'}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Attendance Form & QR Code Verification */}
      <section className="bg-white rounded-3xl border border-[#E9EDF5] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E9EDF5] pb-5">
          <div>
            <h3 className="text-lg font-bold font-display text-[#101735]">
              Formulir Pencatatan Kehadiran
            </h3>
            <p className="text-xs sm:text-sm text-[#101735]/65 mt-0.5">
              Isi identitas di bawah atau biarkan kosong untuk langsung mencoba fitur absensi.
            </p>
          </div>

          {/* Interactive Type Selector Tabs */}
          <div className="inline-flex p-1 rounded-xl bg-[#F5F6FA] border border-[#E9EDF5] overflow-x-auto">
            {ATTENDANCE_TYPES.map((type) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
                    active
                      ? 'bg-[#174BFA] text-white shadow-sm'
                      : 'text-[#101735]/70 hover:text-[#101735]'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Identity Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="att-emp-id"
              className="block text-xs font-semibold text-[#101735] mb-1.5"
            >
              ID (Opsional)
            </label>
            <input
              id="att-emp-id"
              type="text"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder="Otomatis: UJI-COBA jika kosong"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
            />
          </div>

          <div>
            <label
              htmlFor="att-emp-name"
              className="block text-xs font-semibold text-[#101735] mb-1.5"
            >
              Nama Lengkap (Opsional)
            </label>
            <input
              id="att-emp-name"
              type="text"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              placeholder="Otomatis: Pengguna Uji Coba"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
            />
          </div>

          <div>
            <label
              htmlFor="att-division"
              className="block text-xs font-semibold text-[#101735] mb-1.5"
            >
              Divisi (Opsional)
            </label>
            <input
              id="att-division"
              type="text"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              placeholder="Uji Coba"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
            />
          </div>
        </div>

        {/* Conditional Flow: Hadir (QR Code) vs Izin/Sakit/Cuti */}
        {selectedType === 'Hadir' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 items-stretch">
            {/* QR Camera / Demo Scanner Panel */}
            <div className="lg:col-span-6 rounded-2xl border border-[#E9EDF5] bg-[#F5F6FA] p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-[#174BFA]" />
                  <h4 className="text-sm font-bold text-[#101735]">
                    Verifikasi QR Code Area Kantor
                  </h4>
                </div>
                <span className="text-xs font-medium text-[#174BFA]">
                  Mode Demo Tersedia
                </span>
              </div>

              {cameraActive ? (
                <div className="relative rounded-2xl overflow-hidden bg-[#101735] aspect-video">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-40 h-40 border-2 border-[#B8F500] rounded-2xl" />
                  </div>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-[#101735]/80 text-white text-xs font-semibold hover:bg-[#101735]"
                  >
                    Matikan Kamera
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#174BFA]/35 bg-white p-5 flex flex-col items-center text-center space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-[#101735] text-[#B8F500] flex items-center justify-center">
                    <QrCode className="w-9 h-9" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#101735]">
                      Pindai QR Code di Lobi atau Pos Operasional
                    </p>
                    <p className="text-xs text-[#101735]/65 max-w-sm">
                      Aktifkan kamera untuk pemindaian langsung, atau pilih titik QR
                      kantor simulasi di sebelah kanan jika belum terhubung ke perangkat
                      pemindai kantor.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#174BFA] text-[#174BFA] hover:bg-[#174BFA]/5 text-xs font-semibold transition-colors min-h-[40px]"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Aktifkan Kamera Scanner</span>
                  </button>
                </div>
              )}

              {cameraError && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                  {cameraError}
                </p>
              )}
            </div>

            {/* QR Selection & Check-in / Check-out Trigger */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#101735]">
                  Pilih Titik QR Kantor (Simulasi Mode Demo)
                </p>
                <div className="space-y-2">
                  {OFFICE_QR_POINTS.map((point) => {
                    const checked = selectedQr === point.code;
                    return (
                      <button
                        key={point.code}
                        type="button"
                        onClick={() => {
                          setSelectedQr(point.code);
                          setManualQrInput(point.code);
                        }}
                        className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 min-h-[52px] ${
                          checked
                            ? 'border-[#174BFA] bg-[#174BFA]/5'
                            : 'border-[#E9EDF5] bg-white hover:bg-[#F5F6FA]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#101735]">
                            {point.label}
                          </p>
                          <p className="text-xs text-[#101735]/60">
                            {point.zone} ·{' '}
                            <span className="font-mono">{point.code}</span>
                          </p>
                        </div>
                        {checked && (
                          <CheckCircle2 className="w-5 h-5 text-[#174BFA] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="manual-qr"
                    className="block text-xs font-semibold text-[#101735] mb-1"
                  >
                    Atau Masukkan Kode QR Terpindai
                  </label>
                  <input
                    id="manual-qr"
                    type="text"
                    value={manualQrInput}
                    onChange={(e) => setManualQrInput(e.target.value)}
                    placeholder="SAPA-HQ-LOBBY-01"
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleCheckIn}
                  disabled={submitting || currentStatus !== 'BELUM_ABSEN'}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#174BFA] hover:bg-[#1440DB] text-white text-sm font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed min-h-[48px]"
                >
                  <LogIn className="w-4 h-4" />
                  <span>
                    {currentStatus === 'BELUM_ABSEN'
                      ? submitting
                        ? 'Memvalidasi QR...'
                        : 'Check-in Sekarang'
                      : 'Check-in Sudah Tercatat'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCheckOut}
                  disabled={submitting || currentStatus !== 'SUDAH_CHECKIN'}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#101735] hover:bg-[#1D2856] text-white text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed min-h-[48px]"
                >
                  <LogOut className="w-4 h-4 text-[#B8F500]" />
                  <span>Check-out</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitAbsence} className="space-y-4 pt-2">
            <div>
              <label
                htmlFor="absence-notes"
                className="block text-xs font-semibold text-[#101735] mb-1.5"
              >
                Keterangan {selectedType} *
              </label>
              <textarea
                id="absence-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={`Tuliskan alasan pengajuan ${selectedType.toLowerCase()} Anda secara jelas...`}
                className="w-full px-4 py-3 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101735] mb-1.5">
                Unggah Foto / Dokumen Pendukung (Surat Dokter / Surat Tugas / Lainnya)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#174BFA]/50 bg-[#F5F6FA] hover:bg-[#E9EDF5] text-xs font-semibold text-[#101735] cursor-pointer transition-colors min-h-[44px]">
                  <Upload className="w-4 h-4 text-[#174BFA]" />
                  <span>Pilih Foto / Dokumen</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {attachment && (
                  <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#E9EDF5] text-xs text-[#101735]">
                    <Paperclip className="w-3.5 h-3.5 text-[#174BFA]" />
                    <span className="max-w-[200px] truncate font-medium">
                      {attachment.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      aria-label="Hapus lampiran"
                      className="text-[#101735]/60 hover:text-rose-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {attachment?.previewUrl && (
                <img
                  src={attachment.previewUrl}
                  alt="Pratinjau dokumen pendukung"
                  className="mt-3 h-28 w-auto rounded-xl border border-[#E9EDF5] object-cover"
                />
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting || currentStatus !== 'BELUM_ABSEN'}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#174BFA] hover:bg-[#1440DB] text-white text-sm font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed min-h-[48px]"
              >
                <FileText className="w-4 h-4" />
                <span>
                  {currentStatus !== 'BELUM_ABSEN'
                    ? 'Status Hari Ini Sudah Tercatat'
                    : submitting
                      ? 'Mengirim Pengajuan...'
                      : `Kirim Pengajuan ${selectedType}`}
                </span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Monthly Calendar + Attendance History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kalender Kehadiran */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E9EDF5] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-[#101735]">
              Kalender Kehadiran
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() =>
                  setCalendarMonth(new Date(year, monthIdx - 1, 1))
                }
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[#F5F6FA]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-[#101735] px-2 tabular-nums">
                {MONTH_NAMES[monthIdx]} {year}
              </span>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() =>
                  setCalendarMonth(new Date(year, monthIdx + 1, 1))
                }
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-[#F5F6FA]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#101735]/55">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
              <div key={d} className="py-1.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="h-9" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(
                day
              ).padStart(2, '0')}`;
              const rec = historyByDate.get(iso);
              const isToday = iso === todayIso;

              let cellStyle = 'bg-[#F5F6FA] text-[#101735]/80';
              if (rec?.status === 'ABSENSI_SELESAI') {
                cellStyle = 'bg-[#B8F500]/45 text-[#101735] font-bold';
              } else if (rec?.status === 'SUDAH_CHECKIN') {
                cellStyle = 'bg-[#174BFA] text-white font-bold';
              } else if (
                rec?.status === 'IZIN' ||
                rec?.status === 'SAKIT' ||
                rec?.status === 'CUTI'
              ) {
                cellStyle = 'bg-amber-100 text-amber-900 font-bold';
              }

              return (
                <div
                  key={iso}
                  title={rec ? `${iso}: ${getAttendanceStatusMeta(rec.status).label}` : iso}
                  className={`h-9 rounded-xl flex items-center justify-center text-xs tabular-nums ${cellStyle} ${
                    isToday ? 'ring-2 ring-[#101735]' : ''
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E9EDF5] flex flex-wrap gap-3 text-[11px] text-[#101735]/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#174BFA]" /> Check-in
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#B8F500]" /> Selesai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-200" /> Izin/Sakit/Cuti
            </span>
          </div>
        </div>

        {/* Riwayat Kehadiran */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E9EDF5] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold font-display text-[#101735]">
              Riwayat Kehadiran
            </h3>
            <span className="text-xs text-[#101735]/60 tabular-nums">
              {attendanceHistory.length} catatan
            </span>
          </div>

          {attendanceHistory.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#101735]/60">
              Belum ada riwayat kehadiran yang tercatat.
            </div>
          ) : (
            <div className="divide-y divide-[#E9EDF5]">
              {attendanceHistory.map((rec) => {
                const meta = getAttendanceStatusMeta(rec.status);
                return (
                  <div
                    key={rec.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#101735]">
                          {formatShortDate(rec.date)}
                        </span>
                        <span aria-hidden="true" className="text-[#101735]/30">
                          ·
                        </span>
                        <span className="text-xs font-medium text-[#101735]/75">
                          {rec.employeeName} ({rec.employeeId})
                        </span>
                      </div>
                      <p className="text-xs text-[#101735]/60">
                        {rec.type === 'Hadir'
                          ? `QR: ${rec.qrCodePoint || '-'} · Masuk ${
                              rec.checkInTime || '--:--'
                            } · Keluar ${rec.checkOutTime || '--:--'}`
                          : `${rec.type}: ${rec.notes || '-'}`}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center self-start sm:self-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${meta.badgeBg} ${meta.badgeText}`}
                    >
                      <Clock className="w-3 h-3" />
                      {meta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
