import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AccountSession,
  AspirationCategory,
  AspirationItem,
  AspirationStatus,
  AttachmentFile,
  AttendanceRecord,
  AttendanceType,
  EmployeeProfile,
  InformationItem,
  NotificationItem,
  PageId,
} from './types/sapa';
import { getDatabaseIntegrationStatus } from './services/databaseConfig';
import { sapaApi } from './services/sapaApi';
import { NavShell } from './components/NavShell';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { AccountConnectorModal } from './components/AccountConnectorModal';
import { InfoDetailModal } from './components/InfoDetailModal';
import { AdminAccessModal } from './components/AdminAccessModal';
import { CursorWaveEffect } from './components/CursorWaveEffect';
import { LandingPage } from './pages/LandingPage';
import { BerandaPage } from './pages/BerandaPage';
import { AbsensiPage } from './pages/AbsensiPage';
import { InformasiPage } from './pages/InformasiPage';
import { AspirasiPage } from './pages/AspirasiPage';
import { NotifikasiPage } from './pages/NotifikasiPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const EMPTY_SESSION: AccountSession = {
  connected: false,
  provider: 'none',
  displayName: null,
  email: null,
  employeeId: null,
  division: null,
};

export default function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [activePage, setActivePage] = useState<PageId>('beranda');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [session, setSession] = useState<AccountSession>(EMPTY_SESSION);
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceRecord[]>([]);
  const [informationList, setInformationList] = useState<InformationItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [aspirations, setAspirations] = useState<AspirationItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);

  const [selectedInfo, setSelectedInfo] = useState<InformationItem | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [adminGateOpen, setAdminGateOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const backendStatus = useMemo(() => getDatabaseIntegrationStatus(), []);

  const showToast = useCallback(
    (type: 'success' | 'error' | 'info', title: string, message: string) => {
      const id = String(Date.now());
      setToast({ id, type, title, message });
      setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 4500);
    },
    []
  );

  const loadBootstrap = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await sapaApi.getBootstrap();
      setSession(data.session);
      setTodayRecord(data.todayRecord);
      setAttendanceHistory(data.attendanceHistory);
      setInformationList(data.information);
      setCategories(data.categories);
      setAspirations(data.aspirations);
      setNotifications(data.notifications);
      setEmployees(data.employees);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data SAPA dari server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const handleSaveSession = async (payload: {
    displayName?: string | null;
    email?: string | null;
    employeeId?: string | null;
    division?: string | null;
    clear?: boolean;
  }) => {
    const res = await sapaApi.updateSessionProfile(payload);
    setSession(res.session);
    showToast(
      'info',
      res.session.connected ? 'Profil Akun Terhubung' : 'Profil Akun Dilepas',
      res.session.connected
        ? 'Sapaan Beranda telah diperbarui sesuai identitas akun Anda.'
        : 'Sapaan Beranda kembali ke mode netral tanpa identitas.'
    );
  };

  const handleSubmitAttendance = async (payload: {
    action: 'checkin' | 'checkout' | 'absence';
    date: string;
    employeeId: string;
    employeeName: string;
    division: string;
    type: AttendanceType;
    qrCodePoint?: string;
    notes?: string;
    attachment?: AttachmentFile | null;
  }) => {
    try {
      const res = await sapaApi.submitAttendance(payload);
      setTodayRecord(res.record);
      setAttendanceHistory(res.attendanceHistory);
      setNotifications((prev) => [res.notification, ...prev]);
      showToast(
        'success',
        res.notification.title,
        res.notification.description
      );
    } catch (err) {
      showToast(
        'error',
        'Pencatatan Absensi Gagal',
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan absensi.'
      );
      throw err;
    }
  };

  const handleSubmitAspiration = async (payload: {
    category: AspirationCategory;
    title: string;
    message: string;
    isAnonymous: boolean;
    senderName?: string | null;
    senderEmployeeId?: string | null;
    attachment?: AttachmentFile | null;
  }) => {
    try {
      const res = await sapaApi.submitAspiration(payload);
      setAspirations((prev) => [res.aspiration, ...prev]);
      setNotifications((prev) => [res.notification, ...prev]);
      showToast(
        'success',
        'Aspirasi Berhasil Dikirim',
        `Nomor referensi Anda: ${res.aspiration.referenceNumber}`
      );
      return res.aspiration;
    } catch (err) {
      showToast(
        'error',
        'Pengiriman Aspirasi Gagal',
        err instanceof Error ? err.message : 'Gagal mengirim aspirasi.'
      );
      throw err;
    }
  };

  const handleMarkNotificationRead = async (id: string | 'all') => {
    try {
      const res = await sapaApi.markNotificationRead(id);
      setNotifications(res.notifications);
    } catch (err) {
      showToast(
        'error',
        'Gagal Memperbarui Notifikasi',
        err instanceof Error ? err.message : 'Terjadi kesalahan.'
      );
    }
  };

  const handleOpenNotificationTarget = async (notif: NotificationItem) => {
    if (!notif.isRead) {
      await handleMarkNotificationRead(notif.id);
    }
    if (notif.relatedId) {
      const matched = informationList.find((i) => i.id === notif.relatedId);
      if (matched) {
        setSelectedInfo(matched);
        return;
      }
    }
    if (notif.targetPage) {
      setActivePage(notif.targetPage);
    }
  };

  const handleVerifyAdmin = async (accessCode: string) => {
    const res = await sapaApi.verifyAdminAccess(accessCode);
    setAdminToken(res.token);
    setShowLanding(false);
    setActivePage('admin');
    showToast(
      'success',
      'Akses HRD Admin Terverifikasi',
      'Selamat datang di Dashboard Manajemen HRD SAPA.'
    );
  };

  const handleCreateInformation = async (
    payload: Omit<InformationItem, 'id'>
  ) => {
    if (!adminToken) return;
    const res = await sapaApi.createInformation(adminToken, payload);
    setInformationList(res.information);
    setNotifications((prev) => [res.notification, ...prev]);
    showToast(
      'success',
      'Informasi Dipublikasikan',
      'Informasi perusahaan baru langsung tampil di Beranda dan halaman Informasi.'
    );
  };

  const handleDeleteInformation = async (id: string) => {
    if (!adminToken) return;
    try {
      const res = await sapaApi.deleteInformation(adminToken, id);
      setInformationList(res.information);
      showToast('info', 'Informasi Dihapus', 'Item informasi telah dihapus.');
    } catch (err) {
      showToast(
        'error',
        'Gagal Menghapus Informasi',
        err instanceof Error ? err.message : 'Terjadi kesalahan.'
      );
    }
  };

  const handleAddCategory = async (name: string) => {
    if (!adminToken) return;
    const res = await sapaApi.addCategory(adminToken, name);
    setCategories(res.categories);
    showToast(
      'success',
      'Kategori Ditambahkan',
      `Kategori "${name}" kini tersedia di filter informasi.`
    );
  };

  const handleUpdateAspiration = async (
    id: string,
    status: AspirationStatus,
    hrdResponse?: string
  ) => {
    if (!adminToken) return;
    const res = await sapaApi.updateAspirationStatus(
      adminToken,
      id,
      status,
      hrdResponse
    );
    setAspirations(res.aspirations);
    setNotifications((prev) => [res.notification, ...prev]);
    showToast(
      'success',
      'Aspirasi Diperbarui',
      `Status aspirasi diperbarui menjadi ${status}.`
    );
  };

  const handleUpsertEmployee = async (emp: EmployeeProfile) => {
    if (!adminToken) return;
    const res = await sapaApi.upsertEmployee(adminToken, emp);
    setEmployees(res.employees);
    showToast(
      'success',
      'Data Karyawan Tersimpan',
      `Data ${emp.fullName} (${emp.employeeId}) telah diperbarui.`
    );
  };

  const handleEnterPortal = (targetPage: PageId) => {
    if (targetPage === 'admin' && !adminToken) {
      setAdminGateOpen(true);
      return;
    }
    setActivePage(targetPage);
    setShowLanding(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <CursorWaveEffect />
      {showLanding ? (
        <LandingPage
          session={session}
          onEnterPortal={handleEnterPortal}
          onOpenAccountModal={() => setAccountModalOpen(true)}
          onOpenAdminGate={() => setAdminGateOpen(true)}
        />
      ) : (
        <NavShell
          activePage={activePage}
          onNavigate={(page) => {
            if (page === 'admin' && !adminToken) {
              setAdminGateOpen(true);
              return;
            }
            setActivePage(page);
          }}
          session={session}
          unreadCount={unreadCount}
          isAdminAuthorized={Boolean(adminToken)}
          onOpenAccountModal={() => setAccountModalOpen(true)}
          onOpenAdminGate={() => setAdminGateOpen(true)}
          onReturnToLanding={() => {
            setShowLanding(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-44 rounded-3xl bg-[#101735]/15" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 h-64 rounded-3xl bg-white border border-[#E9EDF5]" />
              <div className="lg:col-span-5 h-64 rounded-3xl bg-white border border-[#E9EDF5]" />
            </div>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-3xl border border-rose-200 p-8 text-center space-y-4">
            <p className="text-base font-bold text-[#101735]">
              Tidak dapat memuat data SAPA
            </p>
            <p className="text-sm text-[#101735]/70">{loadError}</p>
            <button
              type="button"
              onClick={loadBootstrap}
              className="px-5 py-2.5 rounded-xl bg-[#174BFA] text-white text-sm font-semibold min-h-[44px]"
            >
              Muat Ulang Data
            </button>
          </div>
        ) : (
          <>
            {activePage === 'beranda' && (
              <BerandaPage
                session={session}
                todayRecord={todayRecord}
                informationList={informationList}
                unreadCount={unreadCount}
                onNavigate={setActivePage}
                onSelectInfo={setSelectedInfo}
                onOpenAccountModal={() => setAccountModalOpen(true)}
              />
            )}

            {activePage === 'absensi' && (
              <AbsensiPage
                session={session}
                todayRecord={todayRecord}
                attendanceHistory={attendanceHistory}
                backendStatus={backendStatus}
                onSubmitAttendance={handleSubmitAttendance}
                onNotify={showToast}
              />
            )}

            {activePage === 'informasi' && (
              <InformasiPage
                informationList={informationList}
                categories={categories}
                onSelectInfo={setSelectedInfo}
              />
            )}

            {activePage === 'aspirasi' && (
              <AspirasiPage
                session={session}
                aspirations={aspirations}
                onSubmitAspiration={handleSubmitAspiration}
                onNotify={showToast}
              />
            )}

            {activePage === 'notifikasi' && (
              <NotifikasiPage
                notifications={notifications}
                onMarkRead={handleMarkNotificationRead}
                onOpenTarget={handleOpenNotificationTarget}
              />
            )}

            {activePage === 'admin' && adminToken && (
              <AdminDashboardPage
                informationList={informationList}
                categories={categories}
                attendanceHistory={attendanceHistory}
                aspirations={aspirations}
                employees={employees}
                backendStatus={backendStatus}
                onCreateInformation={handleCreateInformation}
                onDeleteInformation={handleDeleteInformation}
                onAddCategory={handleAddCategory}
                onUpdateAspiration={handleUpdateAspiration}
                onUpsertEmployee={handleUpsertEmployee}
                onExitAdmin={() => {
                  setAdminToken(null);
                  setActivePage('beranda');
                }}
                onNotify={showToast}
              />
            )}
          </>
        )}
        </NavShell>
      )}

      <InfoDetailModal
        item={selectedInfo}
        onClose={() => setSelectedInfo(null)}
      />

      <AccountConnectorModal
        isOpen={accountModalOpen}
        session={session}
        onClose={() => setAccountModalOpen(false)}
        onSaveSession={handleSaveSession}
      />

      <AdminAccessModal
        isOpen={adminGateOpen}
        onClose={() => setAdminGateOpen(false)}
        onVerify={handleVerifyAdmin}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
