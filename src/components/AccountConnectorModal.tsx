import React, { useEffect, useState } from 'react';
import { BadgeCheck, Building2, Unlink, User, UserCheck, X } from 'lucide-react';
import type { AccountSession } from '../types/sapa';
import { extractAccountGreetingName } from '../utils/userIdentity';

interface AccountConnectorModalProps {
  isOpen: boolean;
  session: AccountSession;
  onClose: () => void;
  onSaveSession: (payload: {
    displayName?: string | null;
    email?: string | null;
    employeeId?: string | null;
    division?: string | null;
    clear?: boolean;
  }) => Promise<void>;
}

export const AccountConnectorModal: React.FC<AccountConnectorModalProps> = ({
  isOpen,
  session,
  onClose,
  onSaveSession,
}) => {
  const [displayName, setDisplayName] = useState(session.displayName ?? '');
  const [employeeId, setEmployeeId] = useState(session.employeeId ?? '');
  const [division, setDivision] = useState(session.division ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDisplayName(session.displayName ?? '');
      setEmployeeId(session.employeeId ?? '');
      setDivision(session.division ?? '');
      setError(null);
    }
  }, [isOpen, session]);

  if (!isOpen) return null;

  const previewName = extractAccountGreetingName({
    connected: Boolean(displayName.trim()),
    provider: 'session-profile',
    displayName: displayName.trim() || null,
    email: null,
    employeeId: employeeId.trim() || null,
    division: division.trim() || null,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!displayName.trim()) {
      setError('Mohon isi Nama Lengkap terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    try {
      await onSaveSession({
        displayName: displayName.trim(),
        email: null,
        employeeId: employeeId.trim() || null,
        division: division.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onSaveSession({ clear: true });
      setDisplayName('');
      setEmployeeId('');
      setDivision('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal melepas profil.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101735]/60 backdrop-blur-sm p-4"
    >
      <div className="bg-white rounded-3xl border border-[#E9EDF5] w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="bg-[#101735] text-white px-6 py-5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-5 h-5 text-[#B8F500]" />
            <h2 id="account-modal-title" className="text-base font-bold font-display">
              Profil Pengguna
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="rounded-xl bg-[#F5F6FA] border border-[#E9EDF5] px-4 py-3">
            <p className="text-xs text-[#101735]/60">Pratinjau Sapaan Beranda</p>
            <p className="text-base font-bold text-[#101735] mt-0.5">
              {previewName ? `Halo, ${previewName}!` : 'Halo!'}
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="profile-fullname"
              className="block text-xs font-semibold text-[#101735] mb-1.5"
            >
              Nama Lengkap *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#101735]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-fullname"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Masukkan nama lengkap Anda"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-id"
              className="block text-xs font-semibold text-[#101735] mb-1.5"
            >
              ID (Opsional)
            </label>
            <div className="relative">
              <BadgeCheck className="w-4 h-4 text-[#101735]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-id"
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="Masukkan ID (opsional)"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-division"
              className="block text-xs font-semibold text-[#101735] mb-1.5"
            >
              Divisi (Opsional)
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-[#101735]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-division"
                type="text"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                placeholder="Masukkan divisi (opsional)"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {session.connected ? (
              <button
                type="button"
                onClick={handleClear}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors min-h-[42px]"
              >
                <Unlink className="w-4 h-4" />
                Lepas Profil
              </button>
            ) : (
              <span className="text-xs text-[#101735]/50">
                ID dan Divisi tidak wajib diisi
              </span>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#174BFA] text-white text-sm font-semibold hover:bg-[#123FD6] transition-colors disabled:opacity-60 min-h-[42px]"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
