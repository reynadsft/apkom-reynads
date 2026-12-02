import React, { useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';

interface AdminAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (accessCode: string) => Promise<void>;
}

export const AdminAccessModal: React.FC<AdminAccessModalProps> = ({
  isOpen,
  onClose,
  onVerify,
}) => {
  const [accessCode, setAccessCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!accessCode.trim()) {
      setError('Masukkan kode akses HRD Admin.');
      return;
    }
    setLoading(true);
    try {
      await onVerify(accessCode.trim());
      setAccessCode('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Verifikasi gagal. Periksa kode akses Anda.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-gate-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101735]/65 backdrop-blur-sm p-4"
    >
      <div className="bg-white rounded-3xl border border-[#E9EDF5] w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="bg-[#101735] text-white px-6 py-5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#B8F500]" />
            <h2 id="admin-gate-title" className="text-base font-bold font-display">
              Verifikasi Akses Admin HRD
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
          <p className="text-xs sm:text-sm text-[#101735]/75 leading-relaxed">
            Dashboard Admin HRD terpisah dari portal utama. Untuk keperluan uji coba,
            Anda dapat masuk langsung atau menggunakan kode akses demo{' '}
            <span className="font-mono font-bold text-[#174BFA]">HRD2026</span>.
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              setError(null);
              try {
                await onVerify('HRD2026');
                onClose();
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : 'Gagal membuka mode demo HRD.'
                );
              } finally {
                setLoading(false);
              }
            }}
            className="w-full px-4 py-3 rounded-xl bg-[#B8F500] hover:bg-[#ACE500] text-[#101735] text-xs sm:text-sm font-bold transition-colors min-h-[44px]"
          >
            Masuk Mode Demo HRD
          </button>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="hrd-access-code"
              className="block text-xs font-semibold text-[#101735] mb-1.5"
            >
              Atau Masukkan Kode Akses HRD
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#101735]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="hrd-access-code"
                type="password"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Masukkan kode akses (HRD2026)..."
                className="w-full pl-10 pr-4 py-3 text-sm font-mono rounded-xl border border-[#E9EDF5] bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E9EDF5] text-xs font-semibold text-[#101735] hover:bg-[#F5F6FA] min-h-[42px]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-[#174BFA] hover:bg-[#1440DB] text-white text-sm font-semibold transition-colors min-h-[42px] disabled:opacity-60"
            >
              {loading ? 'Memverifikasi...' : 'Masuk Dashboard HRD'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
