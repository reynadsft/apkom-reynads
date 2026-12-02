import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onClose }) => {
  if (!toast) return null;

  const styles =
    toast.type === 'success'
      ? {
          container: 'bg-[#101735] text-white border-[#B8F500]/40',
          icon: <CheckCircle2 className="w-5 h-5 text-[#B8F500] shrink-0" />,
        }
      : toast.type === 'error'
        ? {
            container: 'bg-rose-950 text-white border-rose-400/40',
            icon: <AlertCircle className="w-5 h-5 text-rose-300 shrink-0" />,
          }
        : {
            container: 'bg-[#101735] text-white border-[#174BFA]/50',
            icon: <Info className="w-5 h-5 text-[#B8F500] shrink-0" />,
          };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-[400px] z-50 transition-all duration-200"
    >
      <div
        className={`flex items-start gap-3 p-4 rounded-2xl border shadow-xl ${styles.container}`}
      >
        <div className="mt-0.5">{styles.icon}</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold leading-snug">{toast.title}</p>
          <p className="text-xs text-white/80 mt-0.5 leading-relaxed">
            {toast.message}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
