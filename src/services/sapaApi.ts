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
} from '../types/sapa';

export interface BootstrapResponse {
  session: AccountSession;
  todayRecord: AttendanceRecord | null;
  attendanceHistory: AttendanceRecord[];
  information: InformationItem[];
  categories: string[];
  aspirations: AspirationItem[];
  notifications: NotificationItem[];
  employees: EmployeeProfile[];
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Permintaan gagal (${res.status})`);
  }
  return data;
}

export const sapaApi = {
  getBootstrap: () => requestJson<BootstrapResponse>('/api/bootstrap'),

  updateSessionProfile: (payload: {
    displayName?: string | null;
    email?: string | null;
    employeeId?: string | null;
    division?: string | null;
    clear?: boolean;
  }) =>
    requestJson<{ session: AccountSession }>('/api/session', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitAttendance: (payload: {
    action: 'checkin' | 'checkout' | 'absence';
    date: string;
    employeeId: string;
    employeeName: string;
    division: string;
    type: AttendanceType;
    qrCodePoint?: string;
    notes?: string;
    attachment?: AttachmentFile | null;
  }) =>
    requestJson<{
      record: AttendanceRecord;
      attendanceHistory: AttendanceRecord[];
      notification: NotificationItem;
    }>('/api/attendance', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitAspiration: (payload: {
    category: AspirationCategory;
    title: string;
    message: string;
    isAnonymous: boolean;
    senderName?: string | null;
    senderEmployeeId?: string | null;
    attachment?: AttachmentFile | null;
  }) =>
    requestJson<{
      aspiration: AspirationItem;
      notification: NotificationItem;
    }>('/api/aspirations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  markNotificationRead: (id: string | 'all') =>
    requestJson<{ notifications: NotificationItem[] }>('/api/notifications/read', {
      method: 'POST',
      body: JSON.stringify({ id }),
    }),

  verifyAdminAccess: (accessCode: string) =>
    requestJson<{ authorized: boolean; token: string }>('/api/admin/verify', {
      method: 'POST',
      body: JSON.stringify({ accessCode }),
    }),

  createInformation: (
    adminToken: string,
    payload: Omit<InformationItem, 'id'>
  ) =>
    requestJson<{ information: InformationItem[]; notification: NotificationItem }>(
      '/api/admin/information',
      {
        method: 'POST',
        headers: { 'x-admin-token': adminToken },
        body: JSON.stringify(payload),
      }
    ),

  deleteInformation: (adminToken: string, id: string) =>
    requestJson<{ information: InformationItem[] }>(
      `/api/admin/information/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: { 'x-admin-token': adminToken },
      }
    ),

  addCategory: (adminToken: string, name: string) =>
    requestJson<{ categories: string[] }>('/api/admin/categories', {
      method: 'POST',
      headers: { 'x-admin-token': adminToken },
      body: JSON.stringify({ name }),
    }),

  updateAspirationStatus: (
    adminToken: string,
    id: string,
    status: AspirationStatus,
    hrdResponse?: string
  ) =>
    requestJson<{ aspirations: AspirationItem[]; notification: NotificationItem }>(
      `/api/admin/aspirations/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: { 'x-admin-token': adminToken },
        body: JSON.stringify({ status, hrdResponse }),
      }
    ),

  upsertEmployee: (adminToken: string, employee: EmployeeProfile) =>
    requestJson<{ employees: EmployeeProfile[] }>('/api/admin/employees', {
      method: 'POST',
      headers: { 'x-admin-token': adminToken },
      body: JSON.stringify(employee),
    }),
};
