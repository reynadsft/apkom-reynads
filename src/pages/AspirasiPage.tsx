import React, { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  MessageSquarePlus,
  Paperclip,
  Send,
  Shield,
  Upload,
  X,
} from 'lucide-react';
import type {
  AccountSession,
  AspirationCategory,
  AspirationItem,
  AttachmentFile,
} from '../types/sapa';
import { formatShortDate } from '../utils/userIdentity';

interface AspirasiPageProps {
  session: AccountSession;
  aspirations: AspirationItem[];
  onSubmitAspiration: (payload: {
    category: AspirationCategory;
    title: string;
    message: string;
    isAnonymous: boolean;
    senderName?: string | null;
    senderEmployeeId?: string | null;
    attachment?: AttachmentFile | null;
  }) => Promise<AspirationItem>;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
}

const ASPIRATION_CATEGORIES: AspirationCategory[] = [
  'Saran',
  'Kritik',
  'Fasilitas Kerja',
  'Lingkungan Kerja',
  'Manajemen',
  'Lainnya',
];

export const AspirasiPage: React.FC<AspirasiPageProps> = ({
  session,
  aspirations,
  onSubmitAspiration,
  onNotify,
}) => {
  const [category, setCategory] = useState<AspirationCategory>('Saran');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [senderName, setSenderName] = useState(session.displayName ?? '');
  const [senderEmployeeId, setSenderEmployeeId] = useState(
    session.employeeId ?? ''
  );
  const [attachment, setAttachment] = useState<AttachmentFile | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<AspirationItem | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      onNotify(
        'error',
        'Ukuran file melebihi batas',
        'Maksimal ukuran lampiran foto atau dokumen adalah 3 MB.'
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      onNotify(
        'error',
        'Judul Aspirasi Terlalu Pendek',
        'Mohon masukkan judul aspirasi minimal 4 karakter.'
      );
      return;
    }
    if (message.trim().length < 10) {
      onNotify(
        'error',
        'Pesan Aspirasi Belum Lengkap',
        'Mohon uraikan masukan atau aspirasi Anda minimal 10 karakter.'
      );
      return;
    }
    if (!isAnonymous && !senderName.trim()) {
      onNotify(
        'error',
        'Nama Pengirim Diperlukan',
        'Isi nama Anda atau aktifkan opsi "Kirim secara anonim".'
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await onSubmitAspiration({
        category,
        title: title.trim(),
        message: message.trim(),
        isAnonymous,
        senderName: isAnonymous ? null : senderName.trim(),
        senderEmployeeId: isAnonymous ? null : senderEmployeeId.trim() || null,
        attachment,
      });
      setLastReceipt(created);
      setTitle('');
      setMessage('');
      setAttachment(null);
    } catch {
      // Error toast is handled in App.tsx
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-[#101735] text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#174BFA] flex items-center justify-center shrink-0">
            <MessageSquarePlus className="w-6 h-6 text-[#B8F500]" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              Suara Anda Berarti
            </h2>
            <p className="text-sm sm:text-base text-white/80 mt-1 max-w-2xl">
              Sampaikan kritik, saran, dan masukan untuk lingkungan kerja yang lebih baik.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Aspiration Form */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-[#E9EDF5] p-6 sm:p-8 shadow-sm">
          {lastReceipt && (
            <div className="mb-6 rounded-2xl bg-[#B8F500]/25 border border-[#B8F500] p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#101735]">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
                  <span className="text-sm font-bold">
                    Aspirasi Berhasil Dikirim
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLastReceipt(null)}
                  aria-label="Tutup ringkasan pengiriman"
                  className="text-[#101735]/60 hover:text-[#101735]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-[#101735]/80">
                Simpan nomor referensi berikut untuk memantau tindak lanjut HRD:
              </p>
              <p className="text-lg font-extrabold font-mono tabular-nums text-[#101735]">
                {lastReceipt.referenceNumber}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="asp-category"
                className="block text-xs font-semibold text-[#101735] mb-1.5"
              >
                Kategori Aspirasi *
              </label>
              <select
                id="asp-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as AspirationCategory)
                }
                className="w-full px-4 py-3 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
              >
                {ASPIRATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="asp-title"
                className="block text-xs font-semibold text-[#101735] mb-1.5"
              >
                Judul Aspirasi *
              </label>
              <input
                id="asp-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ringkasan topik masukan Anda..."
                className="w-full px-4 py-3 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
              />
            </div>

            <div>
              <label
                htmlFor="asp-message"
                className="block text-xs font-semibold text-[#101735] mb-1.5"
              >
                Isi Pesan *
              </label>
              <textarea
                id="asp-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan saran, kritik, atau masukan secara konstruktif..."
                className="w-full px-4 py-3 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101735] mb-1.5">
                Unggah Foto atau Dokumen (Opsional)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#174BFA]/45 bg-[#F5F6FA] hover:bg-[#E9EDF5] text-xs font-semibold text-[#101735] cursor-pointer transition-colors min-h-[44px]">
                  <Upload className="w-4 h-4 text-[#174BFA]" />
                  <span>Unggah Foto / Dokumen (Opsional)</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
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
            </div>

            {/* Anonymous Toggle */}
            <div className="rounded-2xl bg-[#F5F6FA] border border-[#E9EDF5] p-4 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="mt-0.5 w-5 h-5 rounded accent-[#174BFA] cursor-pointer"
                />
                <div>
                  <span className="text-sm font-bold text-[#101735]">
                    Kirim secara anonim
                  </span>
                  <p className="text-xs text-[#101735]/70 flex items-center gap-1.5 mt-0.5">
                    <Shield className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                    <span>
                      Identitas pengirim tidak ditampilkan kepada penerima aspirasi.
                    </span>
                  </p>
                </div>
              </label>

              {!isAnonymous && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E9EDF5]">
                  <div>
                    <label
                      htmlFor="asp-sender-name"
                      className="block text-xs font-semibold text-[#101735] mb-1"
                    >
                      Nama Pengirim *
                    </label>
                    <input
                      id="asp-sender-name"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="asp-sender-id"
                      className="block text-xs font-semibold text-[#101735] mb-1"
                    >
                      ID Karyawan (Opsional)
                    </label>
                    <input
                      id="asp-sender-id"
                      type="text"
                      value={senderEmployeeId}
                      onChange={(e) => setSenderEmployeeId(e.target.value)}
                      placeholder="EMP-LOG-1042"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#174BFA] hover:bg-[#1440DB] text-white text-sm font-semibold transition-colors min-h-[48px] disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Mengirim Aspirasi...' : 'Kirim Aspirasi'}</span>
            </button>
          </form>
        </section>

        {/* Status & Tracking Feed */}
        <section className="lg:col-span-5 bg-white rounded-3xl border border-[#E9EDF5] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E9EDF5] pb-4">
            <div>
              <h3 className="text-base font-bold font-display text-[#101735]">
                Status Tindak Lanjut Aspirasi
              </h3>
              <p className="text-xs text-[#101735]/60 mt-0.5">
                Pantau perkembangan masukan melalui nomor referensi.
              </p>
            </div>
          </div>

          {aspirations.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#101735]/60">
              Belum ada aspirasi yang dikirim pada sesi ini.
            </div>
          ) : (
            <div className="divide-y divide-[#E9EDF5]">
              {aspirations.map((asp) => (
                <div key={asp.id} className="py-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[#174BFA] tabular-nums">
                      {asp.referenceNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        asp.status === 'Selesai'
                          ? 'bg-[#B8F500]/40 text-[#101735]'
                          : asp.status === 'Ditindaklanjuti'
                            ? 'bg-[#174BFA]/10 text-[#174BFA]'
                            : 'bg-[#E9EDF5] text-[#101735]'
                      }`}
                    >
                      {asp.status}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-[#101735] leading-snug">
                    {asp.title}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#101735]/60">
                    <span>{asp.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatShortDate(asp.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      {asp.isAnonymous ? (
                        <>
                          <Lock className="w-3 h-3" /> Anonim
                        </>
                      ) : (
                        asp.senderName
                      )}
                    </span>
                  </div>

                  {asp.hrdResponse && (
                    <div className="mt-2 rounded-xl bg-[#F5F6FA] px-3.5 py-2.5 text-xs text-[#101735]/80">
                      <span className="font-semibold text-[#101735]">
                        Tanggapan HRD:{' '}
                      </span>
                      {asp.hrdResponse}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
