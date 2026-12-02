import React from 'react';
import { Calendar, MapPin, User, X } from 'lucide-react';
import type { InformationItem } from '../types/sapa';
import { formatShortDate } from '../utils/userIdentity';
import { ImageWithFallback } from './ImageWithFallback';

interface InfoDetailModalProps {
  item: InformationItem | null;
  onClose: () => void;
}

export const InfoDetailModal: React.FC<InfoDetailModalProps> = ({
  item,
  onClose,
}) => {
  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101735]/65 backdrop-blur-sm p-4"
    >
      <div className="bg-white rounded-3xl border border-[#E9EDF5] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="relative aspect-[16/9] w-full bg-[#101735] shrink-0 overflow-hidden">
          <ImageWithFallback
            src={item.imageUrl}
            alt={item.title}
            fallbackTitle={item.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101735]/80 via-[#101735]/20 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail informasi"
            className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-2xl bg-[#101735]/75 text-white hover:bg-[#101735] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#101735]/65 font-medium">
              <span className="text-[#174BFA] font-bold">{item.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Dipublikasikan {formatShortDate(item.publishedAt)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                {item.author}
              </span>
            </div>

            <h2
              id="info-detail-title"
              className="text-xl sm:text-2xl font-extrabold font-display text-[#101735] leading-snug"
            >
              {item.title}
            </h2>
          </div>

          {(item.eventDate || item.location) && (
            <div className="rounded-2xl bg-[#F5F6FA] border border-[#E9EDF5] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              {item.eventDate && (
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#174BFA] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-[#101735]/60 font-medium">
                      Waktu / Periode
                    </p>
                    <p className="font-semibold text-[#101735] mt-0.5">
                      {item.eventDate}
                    </p>
                  </div>
                </div>
              )}
              {item.location && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#174BFA] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-[#101735]/60 font-medium">Lokasi</p>
                    <p className="font-semibold text-[#101735] mt-0.5">
                      {item.location}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="space-y-3 text-sm sm:text-base text-[#101735]/85 leading-relaxed whitespace-pre-line">
            {item.content}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#E9EDF5] bg-[#F5F6FA] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#101735] text-white text-sm font-semibold hover:bg-[#174BFA] transition-colors min-h-[44px]"
          >
            Tutup Detail
          </button>
        </div>
      </div>
    </div>
  );
};
