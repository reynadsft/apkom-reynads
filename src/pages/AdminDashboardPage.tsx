import React, { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  Database,
  Download,
  Lock,
  LogOut,
  MessageSquare,
  Newspaper,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AspirationItem,
  AspirationStatus,
  AttendanceRecord,
  BackendStatus,
  EmployeeProfile,
  InformationItem,
} from '../types/sapa';
import {
  formatShortDate,
  getAttendanceStatusMeta,
  getTodayIsoDate,
} from '../utils/userIdentity';

interface AdminDashboardPageProps {
  informationList: InformationItem[];
  categories: string[];
  attendanceHistory: AttendanceRecord[];
  aspirations: AspirationItem[];
  employees: EmployeeProfile[];
  backendStatus: BackendStatus;
  onCreateInformation: (payload: Omit<InformationItem, 'id'>) => Promise<void>;
  onDeleteInformation: (id: string) => Promise<void>;
  onAddCategory: (name: string) => Promise<void>;
  onUpdateAspiration: (
    id: string,
    status: AspirationStatus,
    hrdResponse?: string
  ) => Promise<void>;
  onUpsertEmployee: (emp: EmployeeProfile) => Promise<void>;
  onExitAdmin: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
}

type AdminTab = 'informasi' | 'absensi' | 'aspirasi' | 'karyawan';

const IMAGE_PRESETS = [
  {
    label: 'Armada & Gudang Logistik',
    url: '/src/assets/images/logistics_fleet_warehouse_1796199449498.jpg',
  },
  {
    label: 'Ruang Kerja & Sistem HRIS',
    url: '/src/assets/images/corporate_hris_workspace_1796199450038.jpg',
  },
  {
    label: 'Briefing Tim Operasional',
    url: '/src/assets/images/logistics_team_briefing_1796199449305.jpg',
  },
  {
    label: 'Atrium Kegiatan Karyawan',
    url: '/src/assets/images/corporate_wellness_atrium_1796199450640.jpg',
  },
];

const ASPIRATION_STATUS_LIST: AspirationStatus[] = [
  'Diterima',
  'Ditinjau',
  'Ditindaklanjuti',
  'Selesai',
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  informationList,
  categories,
  attendanceHistory,
  aspirations,
  employees,
  backendStatus,
  onCreateInformation,
  onDeleteInformation,
  onAddCategory,
  onUpdateAspiration,
  onUpsertEmployee,
  onExitAdmin,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('informasi');

  // Information & Category state
  const [infoTitle, setInfoTitle] = useState('');
  const [infoCategory, setInfoCategory] = useState(categories[0] || 'Pengumuman');
  const [infoEventDate, setInfoEventDate] = useState('');
  const [infoLocation, setInfoLocation] = useState('');
  const [infoSummary, setInfoSummary] = useState('');
  const [infoContent, setInfoContent] = useState('');
  const [infoImage, setInfoImage] = useState(IMAGE_PRESETS[0].url);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [savingInfo, setSavingInfo] = useState(false);

  // Attendance filter state
  const [attendanceFilter, setAttendanceFilter] = useState('');

  // Aspiration editing state
  const [editingAspId, setEditingAspId] = useState<string | null>(null);
  const [aspStatusDraft, setAspStatusDraft] =
    useState<AspirationStatus>('Ditinjau');
  const [aspResponseDraft, setAspResponseDraft] = useState('');

  // Employee form state
  const [empId, setEmpId] = useState('');
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empDiv, setEmpDiv] = useState('Supply Chain & Fleet');
  const [empRole, setEmpRole] = useState('');
  const [empLoc, setEmpLoc] = useState('Kantor Pusat Jakarta');

  const filteredAttendance = useMemo(() => {
    const q = attendanceFilter.trim().toLowerCase();
    if (!q) return attendanceHistory;
    return attendanceHistory.filter(
      (r) =>
        r.employeeName.toLowerCase().includes(q) ||
        r.employeeId.toLowerCase().includes(q) ||
        r.division.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q)
    );
  }, [attendanceHistory, attendanceFilter]);

  const handlePublishInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!infoTitle.trim() || !infoSummary.trim() || !infoContent.trim()) {
      onNotify(
        'error',
        'Formulir Informasi Belum Lengkap',
        'Judul, ringkasan, dan isi informasi wajib diisi.'
      );
      return;
    }

    setSavingInfo(true);
    try {
      await onCreateInformation({
        title: infoTitle.trim(),
        category: infoCategory,
        publishedAt: getTodayIsoDate(),
        eventDate: infoEventDate.trim() || undefined,
        location: infoLocation.trim() || undefined,
        summary: infoSummary.trim(),
        content: infoContent.trim(),
        imageUrl: infoImage,
        author: 'HRD & Manajemen SAPA',
      });
      setInfoTitle('');
      setInfoEventDate('');
      setInfoLocation('');
      setInfoSummary('');
      setInfoContent('');
    } catch (err) {
      onNotify(
        'error',
        'Gagal Mempublikasikan Informasi',
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.'
      );
    } finally {
      setSavingInfo(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await onAddCategory(newCategoryName.trim());
      setNewCategoryName('');
    } catch (err) {
      onNotify(
        'error',
        'Gagal Menambah Kategori',
        err instanceof Error ? err.message : 'Terjadi kesalahan.'
      );
    }
  };

  const handleSaveAspirationUpdate = async (id: string) => {
    try {
      await onUpdateAspiration(id, aspStatusDraft, aspResponseDraft);
      setEditingAspId(null);
      setAspResponseDraft('');
    } catch (err) {
      onNotify(
        'error',
        'Gagal Memperbarui Aspirasi',
        err instanceof Error ? err.message : 'Terjadi kesalahan.'
      );
    }
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empId.trim() || !empName.trim() || !empEmail.trim()) {
      onNotify(
        'error',
        'Data Karyawan Belum Lengkap',
        'ID Karyawan, Nama Lengkap, dan Email wajib diisi.'
      );
      return;
    }
    try {
      await onUpsertEmployee({
        employeeId: empId.trim(),
        fullName: empName.trim(),
        email: empEmail.trim(),
        division: empDiv.trim() || 'Operasional',
        roleTitle: empRole.trim() || 'Staf Kantor',
        location: empLoc.trim() || 'Kantor Pusat',
        status: 'Aktif',
      });
      setEmpId('');
      setEmpName('');
      setEmpEmail('');
      setEmpRole('');
    } catch (err) {
      onNotify(
        'error',
        'Gagal Menyimpan Data Karyawan',
        err instanceof Error ? err.message : 'Terjadi kesalahan.'
      );
    }
  };

  const handleDownloadAttendanceCsv = () => {
    const header = [
      'Tanggal',
      'ID Karyawan',
      'Nama',
      'Divisi',
      'Jenis',
      'Status',
      'Check-in',
      'Check-out',
      'Keterangan/QR',
    ];
    const rows = filteredAttendance.map((r) => [
      r.date,
      r.employeeId,
      r.employeeName,
      r.division,
      r.type,
      getAttendanceStatusMeta(r.status).label,
      r.checkInTime || '-',
      r.checkOutTime || '-',
      r.qrCodePoint || r.notes || '-',
    ]);
    const csv = [header, ...rows]
      .map((line) =>
        line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekap-absensi-sapa-${getTodayIsoDate()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* HRD Admin Top Banner */}
      <section className="bg-[#101735] text-white rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-sm">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B8F500]">
            <ShieldCheck className="w-4 h-4" />
            <span>Akses Terotorisasi HRD</span>
          </div>
          <h2 className="text-2xl font-extrabold font-display">
            Dashboard Manajemen HRD SAPA
          </h2>
          <p className="text-xs sm:text-sm text-white/75 flex items-center gap-2">
            <Database className="w-4 h-4 text-[#B8F500] shrink-0" />
            <span>
              {backendStatus.providerLabel} · {backendStatus.notice}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onExitAdmin}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold text-white transition-colors min-h-[44px] self-start md:self-center shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Mode Admin</span>
        </button>
      </section>

      {/* Admin Summary Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E9EDF5] p-5">
          <p className="text-xs text-[#101735]/60 font-medium">Total Informasi</p>
          <p className="text-2xl font-extrabold font-mono tabular-nums text-[#101735] mt-1">
            {informationList.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E9EDF5] p-5">
          <p className="text-xs text-[#101735]/60 font-medium">Catatan Absensi</p>
          <p className="text-2xl font-extrabold font-mono tabular-nums text-[#174BFA] mt-1">
            {attendanceHistory.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E9EDF5] p-5">
          <p className="text-xs text-[#101735]/60 font-medium">Aspirasi Masuk</p>
          <p className="text-2xl font-extrabold font-mono tabular-nums text-[#101735] mt-1">
            {aspirations.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E9EDF5] p-5">
          <p className="text-xs text-[#101735]/60 font-medium">Data Karyawan</p>
          <p className="text-2xl font-extrabold font-mono tabular-nums text-[#101735] mt-1">
            {employees.length}
          </p>
        </div>
      </section>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'informasi', label: 'Informasi & Kategori', icon: Newspaper },
            { id: 'absensi', label: 'Rekap Absensi', icon: CalendarCheck2 },
            { id: 'aspirasi', label: 'Tindak Lanjut Aspirasi', icon: MessageSquare },
            { id: 'karyawan', label: 'Data Karyawan', icon: Users },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors min-h-[44px] ${
                active
                  ? 'bg-[#174BFA] text-white'
                  : 'bg-white border border-[#E9EDF5] text-[#101735]/80 hover:bg-[#E9EDF5]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Informasi, Pengumuman, Jadwal & Kategori */}
      {activeTab === 'informasi' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handlePublishInfo}
            className="lg:col-span-6 bg-white rounded-3xl border border-[#E9EDF5] p-6 space-y-4 shadow-sm"
          >
            <h3 className="text-base font-bold font-display text-[#101735]">
              Tambah Pengumuman / Jadwal Kegiatan
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#101735] mb-1">
                  Kategori *
                </label>
                <select
                  value={infoCategory}
                  onChange={(e) => setInfoCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101735] mb-1">
                  Gambar Ilustrasi
                </label>
                <select
                  value={infoImage}
                  onChange={(e) => setInfoImage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
                >
                  {IMAGE_PRESETS.map((preset) => (
                    <option key={preset.url} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101735] mb-1">
                Judul Informasi *
              </label>
              <input
                type="text"
                value={infoTitle}
                onChange={(e) => setInfoTitle(e.target.value)}
                placeholder="Contoh: Jadwal Briefing K3 Gudang Timur"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#101735] mb-1">
                  Tanggal / Jadwal Kegiatan
                </label>
                <input
                  type="text"
                  value={infoEventDate}
                  onChange={(e) => setInfoEventDate(e.target.value)}
                  placeholder="Jumat, 18 Des 2026 · 09:00 WIB"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101735] mb-1">
                  Lokasi
                </label>
                <input
                  type="text"
                  value={infoLocation}
                  onChange={(e) => setInfoLocation(e.target.value)}
                  placeholder="Atrium Kantor Pusat"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101735] mb-1">
                Ringkasan Singkat *
              </label>
              <input
                type="text"
                value={infoSummary}
                onChange={(e) => setInfoSummary(e.target.value)}
                placeholder="Ringkasan 1-2 kalimat untuk kartu Beranda..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101735] mb-1">
                Isi Lengkap Informasi *
              </label>
              <textarea
                rows={4}
                value={infoContent}
                onChange={(e) => setInfoContent(e.target.value)}
                placeholder="Detail pengumuman atau agenda kegiatan..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
              />
            </div>

            <button
              type="submit"
              disabled={savingInfo}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#174BFA] hover:bg-[#1440DB] text-white text-sm font-semibold min-h-[46px]"
            >
              <Plus className="w-4 h-4" />
              <span>
                {savingInfo ? 'Mempublikasikan...' : 'Publikasikan Informasi'}
              </span>
            </button>
          </form>

          <div className="lg:col-span-6 space-y-6">
            {/* Manage Categories */}
            <div className="bg-white rounded-3xl border border-[#E9EDF5] p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-bold font-display text-[#101735]">
                Kelola Kategori Informasi
              </h3>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-3 py-1.5 rounded-lg bg-[#F5F6FA] border border-[#E9EDF5] text-xs font-semibold text-[#101735]"
                  >
                    {cat}
                  </span>
                ))}
              </div>
              <form onSubmit={handleCreateCategory} className="flex gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Tambah kategori baru (misal: Kebijakan K3)"
                  className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#101735] text-white text-xs font-semibold hover:bg-[#174BFA] transition-colors min-h-[42px]"
                >
                  Tambah
                </button>
              </form>
            </div>

            {/* Active Information List */}
            <div className="bg-white rounded-3xl border border-[#E9EDF5] p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-bold font-display text-[#101735]">
                Daftar Informasi Terpublikasi
              </h3>
              <div className="divide-y divide-[#E9EDF5]">
                {informationList.map((item) => (
                  <div
                    key={item.id}
                    className="py-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs font-medium text-[#174BFA]">
                        {item.category} ·{' '}
                        <span className="text-[#101735]/55 tabular-nums">
                          {formatShortDate(item.publishedAt)}
                        </span>
                      </p>
                      <p className="text-sm font-bold text-[#101735] truncate">
                        {item.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteInformation(item.id)}
                      aria-label={`Hapus ${item.title}`}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Rekap Absensi */}
      {activeTab === 'absensi' && (
        <section className="bg-white rounded-3xl border border-[#E9EDF5] p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h3 className="text-base font-bold font-display text-[#101735]">
              Rekap Absensi Karyawan
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={attendanceFilter}
                onChange={(e) => setAttendanceFilter(e.target.value)}
                placeholder="Cari nama / ID / divisi..."
                className="px-3.5 py-2 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] min-w-[220px]"
              />
              <button
                type="button"
                onClick={handleDownloadAttendanceCsv}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101735] text-white text-xs font-semibold hover:bg-[#174BFA] transition-colors min-h-[40px]"
              >
                <Download className="w-4 h-4" />
                <span>Unduh CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E9EDF5] text-[#101735]/60 text-xs">
                  <th className="py-3 pr-4 font-semibold">Tanggal</th>
                  <th className="py-3 pr-4 font-semibold">ID &amp; Nama</th>
                  <th className="py-3 pr-4 font-semibold">Divisi</th>
                  <th className="py-3 pr-4 font-semibold">Check-in</th>
                  <th className="py-3 pr-4 font-semibold">Check-out</th>
                  <th className="py-3 pr-4 font-semibold">Status</th>
                  <th className="py-3 font-semibold">Titik QR / Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EDF5]">
                {filteredAttendance.map((rec) => {
                  const meta = getAttendanceStatusMeta(rec.status);
                  return (
                    <tr key={rec.id} className="hover:bg-[#F5F6FA]">
                      <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                        {rec.date}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#101735]">
                          {rec.employeeName}
                        </p>
                        <p className="text-xs font-mono text-[#101735]/55">
                          {rec.employeeId}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-[#101735]/75">
                        {rec.division}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                        {rec.checkInTime ?? '--:--'}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                        {rec.checkOutTime ?? '--:--'}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${meta.badgeBg} ${meta.badgeText}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-[#101735]/70 max-w-[220px] truncate">
                        {rec.qrCodePoint || rec.notes || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 3: Tindak Lanjut Aspirasi */}
      {activeTab === 'aspirasi' && (
        <section className="bg-white rounded-3xl border border-[#E9EDF5] p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold font-display text-[#101735]">
              Kotak Masuk &amp; Tindak Lanjut Aspirasi
            </h3>
            <p className="text-xs text-[#101735]/60 mt-0.5">
              Aspirasi anonim tidak menampilkan identitas pengirim kepada HRD.
            </p>
          </div>

          <div className="divide-y divide-[#E9EDF5]">
            {aspirations.map((asp) => {
              const isEditing = editingAspId === asp.id;
              return (
                <div key={asp.id} className="py-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#174BFA] tabular-nums">
                        {asp.referenceNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#101735]">
                        {asp.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#101735]/70">
                        {asp.isAnonymous ? (
                          <>
                            <Lock className="w-3.5 h-3.5" /> Pengirim Anonim
                          </>
                        ) : (
                          `${asp.senderName} (${asp.senderEmployeeId || 'Tanpa ID'})`
                        )}
                      </span>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg bg-[#F5F6FA] border border-[#E9EDF5] text-xs font-bold text-[#101735]">
                      {asp.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-[#101735]">
                      {asp.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#101735]/80 mt-1 leading-relaxed">
                      {asp.message}
                    </p>
                  </div>

                  {isEditing ? (
                    <div className="rounded-2xl bg-[#F5F6FA] border border-[#E9EDF5] p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#101735] mb-1">
                            Status Tindak Lanjut
                          </label>
                          <select
                            value={aspStatusDraft}
                            onChange={(e) =>
                              setAspStatusDraft(
                                e.target.value as AspirationStatus
                              )
                            }
                            className="w-full px-3 py-2 text-sm rounded-xl border border-[#E9EDF5] bg-white"
                          >
                            {ASPIRATION_STATUS_LIST.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-[#101735] mb-1">
                            Catatan Tanggapan HRD
                          </label>
                          <input
                            type="text"
                            value={aspResponseDraft}
                            onChange={(e) => setAspResponseDraft(e.target.value)}
                            placeholder="Tuliskan progres atau tindak lanjut..."
                            className="w-full px-3 py-2 text-sm rounded-xl border border-[#E9EDF5] bg-white"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingAspId(null)}
                          className="px-3.5 py-2 rounded-xl border border-[#E9EDF5] text-xs font-semibold text-[#101735]"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveAspirationUpdate(asp.id)}
                          className="px-4 py-2 rounded-xl bg-[#174BFA] text-white text-xs font-semibold"
                        >
                          Simpan Pembaruan
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[#101735]/65">
                        {asp.hrdResponse
                          ? `Tanggapan: ${asp.hrdResponse}`
                          : 'Belum ada catatan tindak lanjut HRD.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAspId(asp.id);
                          setAspStatusDraft(asp.status);
                          setAspResponseDraft(asp.hrdResponse || '');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#F5F6FA] hover:bg-[#174BFA] text-[#101735] hover:text-white text-xs font-semibold transition-colors min-h-[38px]"
                      >
                        Tindak Lanjuti
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tab 4: Data Karyawan */}
      {activeTab === 'karyawan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddEmployee}
            className="lg:col-span-4 bg-white rounded-3xl border border-[#E9EDF5] p-6 space-y-3.5 shadow-sm"
          >
            <h3 className="text-base font-bold font-display text-[#101735]">
              Tambah / Perbarui Karyawan
            </h3>
            <input
              type="text"
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              placeholder="ID Karyawan (EMP-LOG-1210)"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
            />
            <input
              type="text"
              value={empName}
              onChange={(e) => setEmpName(e.target.value)}
              placeholder="Nama Lengkap"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
            />
            <input
              type="email"
              value={empEmail}
              onChange={(e) => setEmpEmail(e.target.value)}
              placeholder="Email Perusahaan"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
            />
            <input
              type="text"
              value={empDiv}
              onChange={(e) => setEmpDiv(e.target.value)}
              placeholder="Divisi"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
            />
            <input
              type="text"
              value={empRole}
              onChange={(e) => setEmpRole(e.target.value)}
              placeholder="Jabatan"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
            />
            <input
              type="text"
              value={empLoc}
              onChange={(e) => setEmpLoc(e.target.value)}
              placeholder="Lokasi Kantor"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#174BFA] hover:bg-[#1440DB] text-white text-sm font-semibold min-h-[44px]"
            >
              Simpan Data Karyawan
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E9EDF5] p-6 shadow-sm overflow-x-auto">
            <h3 className="text-base font-bold font-display text-[#101735] mb-4">
              Direktori Karyawan Terdaftar
            </h3>
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E9EDF5] text-[#101735]/60 text-xs">
                  <th className="py-2.5 pr-4 font-semibold">ID</th>
                  <th className="py-2.5 pr-4 font-semibold">Nama &amp; Email</th>
                  <th className="py-2.5 pr-4 font-semibold">Divisi &amp; Jabatan</th>
                  <th className="py-2.5 font-semibold">Lokasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EDF5]">
                {employees.map((emp) => (
                  <tr key={emp.employeeId} className="hover:bg-[#F5F6FA]">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold whitespace-nowrap">
                      {emp.employeeId}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#101735]">
                        {emp.fullName}
                      </p>
                      <p className="text-xs text-[#101735]/60">{emp.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="text-[#101735]">{emp.division}</p>
                      <p className="text-xs text-[#101735]/60">
                        {emp.roleTitle}
                      </p>
                    </td>
                    <td className="py-3 text-xs text-[#101735]/75 whitespace-nowrap">
                      {emp.location}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
