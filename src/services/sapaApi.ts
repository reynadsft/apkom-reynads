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
import { demoFallbackStore } from './demoFallbackStore';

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

async function requestWithFallback<T>(
  url: string,
  options: RequestInit | undefined,
  fallbackFn: () => T
): Promise<T> {
  try {
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
      ...options,
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.status === 404 || !contentType.includes('application/json')) {
      return fallbackFn();
    }

    const data = (await res.json()) as T & { error?: string };
    if (!res.ok) {
      throw new Error(data.error || `Permintaan gagal (${res.status})`);
    }
    return data;
  } catch (err) {
    if (err instanceof TypeError) {
      return fallbackFn();
    }
    throw err;
  }
}

export const sapaApi = {
  getBootstrap: () =>
    requestWithFallback<BootstrapResponse>('/api/bootstrap', undefined, () =>
      demoFallbackStore.getBootstrap()
    ),

  updateSessionProfile: (payload: {
    displayName?: string | null;
    email?: string | null;
    employeeId?: string | null;
    division?: string | null;
    clear?: boolean;
  }) =>
    requestWithFallback<{ session: AccountSession }>(
      '/api/session',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => demoFallbackStore.updateSessionProfile(payload)
    ),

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
    requestWithFallback<{
      record: AttendanceRecord;
      attendanceHistory: AttendanceRecord[];
      notification: NotificationItem;
    }>(
      '/api/attendance',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => demoFallbackStore.submitAttendance(payload)
    ),

  submitAspiration: (payload: {
    category: AspirationCategory;
    title: string;
    message: string;
    isAnonymous: boolean;
    senderName?: string | null;
    senderEmployeeId?: string | null;
    attachment?: AttachmentFile | null;
  }) =>
    requestWithFallback<{
      aspiration: AspirationItem;
      notification: NotificationItem;
    }>(
      '/api/aspirations',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => demoFallbackStore.submitAspiration(payload)
    ),

  markNotificationRead: (id: string | 'all') =>
    requestWithFallback<{ notifications: NotificationItem[] }>(
      '/api/notifications/read',
      {
        method: 'POST',
        body: JSON.stringify({ id }),
      },
      () => demoFallbackStore.markNotificationRead(id)
    ),

  verifyAdminAccess: (accessCode: string) =>
    requestWithFallback<{ authorized: boolean; token: string }>(
      '/api/admin/verify',
      {
        method: 'POST',
        body: JSON.stringify({ accessCode }),
      },
      () => demoFallbackStore.verifyAdminAccess(accessCode)
    ),

  createInformation: (
    adminToken: string,
    payload: Omit<InformationItem, 'id'>
  ) =>
    requestWithFallback<{
      information: InformationItem[];
      notification: NotificationItem;
    }>(
      '/api/admin/information',
      {
        method: 'POST',
        headers: { 'x-admin-token': adminToken },
        body: JSON.stringify(payload),
      },
      () => demoFallbackStore.createInformation(payload)
    ),

  deleteInformation: (adminToken: string, id: string) =>
    requestWithFallback<{ information: InformationItem[] }>(
      `/api/admin/information/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: { 'x-admin-token': adminToken },
      },
      () => demoFallbackStore.deleteInformation(id)
    ),

  addCategory: (adminToken: string, name: string) =>
    requestWithFallback<{ categories: string[] }>(
      '/api/admin/categories',
      {
        method: 'POST',
        headers: { 'x-admin-token': adminToken },
        body: JSON.stringify({ name }),
      },
      () => demoFallbackStore.addCategory(name)
    ),

  updateAspirationStatus: (
    adminToken: string,
    id: string,
    status: AspirationStatus,
    hrdResponse?: string
  ) =>
    requestWithFallback<{
      aspirations: AspirationItem[];
      notification: NotificationItem;
    }>(
      `/api/admin/aspirations/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: { 'x-admin-token': adminToken },
        body: JSON.stringify({ status, hrdResponse }),
      },
      () => demoFallbackStore.updateAspirationStatus(id, status, hrdResponse)
    ),

  upsertEmployee: (adminToken: string, employee: EmployeeProfile) =>
    requestWithFallback<{ employees: EmployeeProfile[] }>(
      '/api/admin/employees',
      {
        method: 'POST',
        headers: { 'x-admin-token': adminToken },
        body: JSON.stringify(employee),
      },
      () => demoFallbackStore.upsertEmployee(employee)
    ),
};
