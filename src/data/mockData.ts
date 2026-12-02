import type {
  AspirationItem,
  AttendanceRecord,
  EmployeeProfile,
  InformationItem,
  NotificationItem,
} from '../types/sapa';

export const OFFICE_QR_POINTS = [
  {
    code: 'SAPA-HQ-LOBBY-01',
    label: 'Lobi Utama Kantor Pusat',
    zone: 'Gedung A · Lantai 1',
  },
  {
    code: 'SAPA-WH-GATE-A',
    label: 'Pos Operasional Gudang Timur',
    zone: 'Hub Distribusi · Gate A',
  },
  {
    code: 'SAPA-OPS-FLOOR-2',
    label: 'Ruang Kontrol Armada & Dispatch',
    zone: 'Gedung Operasional · Lantai 2',
  },
] as const;

export const INITIAL_CATEGORIES: string[] = ['Pengumuman', 'Kegiatan', 'Jadwal'];

export const INITIAL_EMPLOYEES: EmployeeProfile[] = [
  {
    employeeId: 'EMP-LOG-1042',
    fullName: 'Nadia Kusuma',
    email: 'nadia.kusuma@nusantaralogistik.id',
    division: 'Supply Chain & Fleet',
    roleTitle: 'Koordinator Operasional Rute',
    location: 'Kantor Pusat Jakarta',
    status: 'Aktif',
  },
  {
    employeeId: 'EMP-LOG-1088',
    fullName: 'Bagas Prakoso',
    email: 'bagas.prakoso@nusantaralogistik.id',
    division: 'Warehouse Management',
    roleTitle: 'Supervisor Hub Distribusi',
    location: 'Hub Bekasi Timur',
    status: 'Aktif',
  },
  {
    employeeId: 'EMP-LOG-1124',
    fullName: 'Siti Rahmawati',
    email: 'siti.rahmawati@nusantaralogistik.id',
    division: 'Finance & Billing',
    roleTitle: 'Analis Administrasi Pengiriman',
    location: 'Kantor Pusat Jakarta',
    status: 'Aktif',
  },
  {
    employeeId: 'EMP-LOG-1159',
    fullName: 'Hendra Wijaya',
    email: 'hendra.wijaya@nusantaralogistik.id',
    division: 'IT & HRIS Support',
    roleTitle: 'Spesialis Sistem Operasional',
    location: 'Kantor Pusat Jakarta',
    status: 'Aktif',
  },
  {
    employeeId: 'EMP-LOG-1203',
    fullName: 'Larasati Putri',
    email: 'larasati.putri@nusantaralogistik.id',
    division: 'People & Culture (HRD)',
    roleTitle: 'HR Operations Specialist',
    location: 'Kantor Pusat Jakarta',
    status: 'Aktif',
  },
];

export const INITIAL_INFORMATION: InformationItem[] = [
  {
    id: 'info-01',
    title: 'Pengumuman Operasional Akhir Tahun & Penyesuaian Shift Gudang',
    category: 'Pengumuman',
    publishedAt: '2026-12-01',
    eventDate: '15 – 31 Desember 2026',
    location: 'Seluruh Hub & Kantor Pusat',
    summary:
      'Penyesuaian jadwal pengiriman rute antarkota dan operasional dock loading selama periode puncak distribusi akhir tahun.',
    content:
      'Sehubungan dengan meningkatnya volume pengiriman menjelang penutupan tahun 2026, manajemen operasional menetapkan penyesuaian jam serah terima dokumen manifest dan jadwal shift gudang mulai tanggal 15 Desember 2026.\n\nSeluruh tim administrasi operasional dan dispatch diharap memastikan pembaruan status armada dilakukan sebelum pukul 16:30 WIB setiap hari kerja. Bagi karyawan yang terjadwal piket operasional akhir tahun, kompensasi lembur dan tunjangan transportasi telah diatur sesuai ketentuan HRD terbaru.',
    imageUrl: '/src/assets/images/logistics_fleet_warehouse_1796199449498.jpg',
    author: 'Divisi Operasional & HRD',
    isPinned: true,
  },
  {
    id: 'info-02',
    title: 'Jadwal Pemeliharaan Terencana Sistem HRIS & Sinkronisasi Absensi',
    category: 'Jadwal',
    publishedAt: '2026-11-29',
    eventDate: 'Sabtu, 5 Desember 2026 · 22:00 – 01:00 WIB',
    location: 'Sistem Internal Kantor',
    summary:
      'Pemeliharaan server basis data kehadiran dijadwalkan di luar jam operasional utama untuk peningkatan keandalan sistem.',
    content:
      'Tim Teknologi Informasi akan melaksanakan pemeliharaan terencana pada layanan sinkronisasi HRIS pada hari Sabtu, 5 Desember 2026 pukul 22:00 hingga 01:00 WIB.\n\nSelama periode tersebut, fitur pengunduhan laporan rekapitulasi lama mungkin mengalami jeda sementara. Pencatatan absensi melalui QR Code kantor tetap berjalan normal dan akan tersinkronisasi secara otomatis setelah proses pemeliharaan selesai.',
    imageUrl: '/src/assets/images/corporate_hris_workspace_1796199450038.jpg',
    author: 'Tim IT Infrastruktur',
  },
  {
    id: 'info-03',
    title: 'Townhall Triwulan IV & Briefing Keselamatan Kerja (K3) Logistik',
    category: 'Kegiatan',
    publishedAt: '2026-11-26',
    eventDate: 'Jumat, 11 Desember 2026 · 09:00 WIB',
    location: 'Atrium Kantor Pusat & Siaran Internal',
    summary:
      'Pemaparan capaian kinerja logistik triwulan keempat sekaligus penyegaran standar keselamatan area kantor dan gudang.',
    content:
      'Seluruh karyawan kantor dan perwakilan supervisor hub diundang menghadiri Townhall Triwulan IV yang akan membahas pencapaian SLA pengiriman, rencana ekspansi armada tahun depan, serta penghargaan tim operasional terbaik.\n\nAcara dilanjutkan dengan sesi penyegaran prosedur K3 dan penanganan tanggap darurat di lingkungan kantor maupun area bongkar muat.',
    imageUrl: '/src/assets/images/logistics_team_briefing_1796199449305.jpg',
    author: 'Corporate Communications',
  },
  {
    id: 'info-04',
    title: 'Hari Kesehatan Karyawan & Donor Darah Perusahaan',
    category: 'Kegiatan',
    publishedAt: '2026-11-22',
    eventDate: 'Rabu, 16 Desember 2026 · 08:30 – 13:00 WIB',
    location: 'Atrium Lantai Dasar Kantor Pusat',
    summary:
      'Pemeriksaan kesehatan dasar gratis (tensi, gula darah, konsultasi gizi) dan aksi donor darah bersama PMI.',
    content:
      'Sebagai bagian dari komitmen kesejahteraan karyawan, HRD bekerja sama dengan klinik mitra dan PMI menyelenggarakan pemeriksaan kesehatan berkala serta donor darah di Atrium Lantai Dasar.\n\nKaryawan yang berminat mengikuti donor darah dimohon mengisi daftar kesiapan di meja resepsionis paling lambat H-2 dan memastikan kondisi fisik dalam keadaan bugar.',
    imageUrl: '/src/assets/images/corporate_wellness_atrium_1796199450640.jpg',
    author: 'People & Culture (HRD)',
  },
];

export const INITIAL_ATTENDANCE_HISTORY: AttendanceRecord[] = [
  {
    id: 'att-demo-1',
    date: '2026-12-01',
    employeeId: 'EMP-LOG-1042',
    employeeName: 'Nadia Kusuma',
    division: 'Supply Chain & Fleet',
    type: 'Hadir',
    status: 'ABSENSI_SELESAI',
    checkInTime: '07:56 WIB',
    checkOutTime: '17:08 WIB',
    qrCodePoint: 'SAPA-HQ-LOBBY-01',
    isDemoMode: true,
    updatedAt: '2026-12-01T17:08:00.000Z',
  },
  {
    id: 'att-demo-2',
    date: '2026-11-30',
    employeeId: 'EMP-LOG-1042',
    employeeName: 'Nadia Kusuma',
    division: 'Supply Chain & Fleet',
    type: 'Hadir',
    status: 'ABSENSI_SELESAI',
    checkInTime: '08:02 WIB',
    checkOutTime: '17:15 WIB',
    qrCodePoint: 'SAPA-HQ-LOBBY-01',
    isDemoMode: true,
    updatedAt: '2026-11-30T17:15:00.000Z',
  },
  {
    id: 'att-demo-3',
    date: '2026-11-27',
    employeeId: 'EMP-LOG-1088',
    employeeName: 'Bagas Prakoso',
    division: 'Warehouse Management',
    type: 'Hadir',
    status: 'ABSENSI_SELESAI',
    checkInTime: '07:48 WIB',
    checkOutTime: '17:05 WIB',
    qrCodePoint: 'SAPA-WH-GATE-A',
    isDemoMode: true,
    updatedAt: '2026-11-27T17:05:00.000Z',
  },
  {
    id: 'att-demo-4',
    date: '2026-11-26',
    employeeId: 'EMP-LOG-1124',
    employeeName: 'Siti Rahmawati',
    division: 'Finance & Billing',
    type: 'Izin',
    status: 'IZIN',
    checkInTime: null,
    checkOutTime: null,
    notes: 'Izin mengurus dokumen administrasi perbankan keluarga.',
    isDemoMode: true,
    updatedAt: '2026-11-26T08:15:00.000Z',
  },
  {
    id: 'att-demo-5',
    date: '2026-11-25',
    employeeId: 'EMP-LOG-1159',
    employeeName: 'Hendra Wijaya',
    division: 'IT & HRIS Support',
    type: 'Hadir',
    status: 'ABSENSI_SELESAI',
    checkInTime: '08:09 WIB',
    checkOutTime: '17:22 WIB',
    qrCodePoint: 'SAPA-OPS-FLOOR-2',
    isDemoMode: true,
    updatedAt: '2026-11-25T17:22:00.000Z',
  },
];

export const INITIAL_ASPIRATIONS: AspirationItem[] = [
  {
    id: 'asp-01',
    referenceNumber: 'ASP-2026-4108',
    category: 'Fasilitas Kerja',
    title: 'Penambahan loker penyimpanan helm di area parkir barat',
    message:
      'Kapasitas rak helm di area parkir karyawan sering penuh pada pukul 08:00 WIB ke atas, terutama saat musim hujan. Mohon pertimbangan penambahan loker tertutup.',
    isAnonymous: true,
    senderName: null,
    senderEmployeeId: null,
    status: 'Ditindaklanjuti',
    hrdResponse:
      'Terima kasih atas masukannya. Tim General Affairs sedang memproses pengadaan 24 unit loker tambahan yang ditargetkan terpasang pertengahan Desember.',
    createdAt: '2026-11-28T09:15:00.000Z',
  },
  {
    id: 'asp-02',
    referenceNumber: 'ASP-2026-3924',
    category: 'Saran',
    title: 'Jadwal ringkas briefing pagi antar divisi dispatch dan billing',
    message:
      'Sinkronisasi 10 menit setiap Senin pagi antara tim dispatch dan billing akan sangat membantu meminimalkan selisih dokumen surat jalan.',
    isAnonymous: false,
    senderName: 'Siti Rahmawati',
    senderEmployeeId: 'EMP-LOG-1124',
    status: 'Selesai',
    hrdResponse:
      'Koordinasi lintas divisi telah dijadwalkan setiap Senin pukul 08:30 WIB di ruang rapat lantai 2.',
    createdAt: '2026-11-24T14:20:00.000Z',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-01',
    title: 'Pengingat Absensi Harian',
    description:
      'Jangan lupa lakukan check-in kehadiran Anda melalui QR Code area kantor atau pilih status izin/sakit/cuti jika berhalangan.',
    category: 'Absensi',
    timestamp: 'Hari ini · 07:45 WIB',
    isRead: false,
    targetPage: 'absensi',
  },
  {
    id: 'notif-02',
    title: 'Pengumuman Operasional Akhir Tahun',
    description:
      'Penyesuaian jadwal pengiriman rute antarkota dan operasional dock loading mulai 15 Desember 2026.',
    category: 'Pengumuman',
    timestamp: '1 Des 2026 · 10:30 WIB',
    isRead: false,
    targetPage: 'informasi',
    relatedId: 'info-01',
  },
  {
    id: 'notif-03',
    title: 'Townhall Triwulan IV & Briefing K3',
    description:
      'Diselenggarakan Jumat, 11 Desember 2026 pukul 09:00 WIB di Atrium Kantor Pusat.',
    category: 'Kegiatan',
    timestamp: '26 Nov 2026 · 15:00 WIB',
    isRead: true,
    targetPage: 'informasi',
    relatedId: 'info-03',
  },
  {
    id: 'notif-04',
    title: 'Pembaruan Status Aspirasi ASP-2026-4108',
    description:
      'Aspirasi mengenai penambahan loker parkir barat berstatus Ditindaklanjuti oleh tim General Affairs & HRD.',
    category: 'Aspirasi',
    timestamp: '29 Nov 2026 · 11:20 WIB',
    isRead: true,
    targetPage: 'aspirasi',
  },
];
