import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, MapPin, Search } from 'lucide-react';
import type { InformationItem } from '../types/sapa';
import { formatShortDate } from '../utils/userIdentity';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface InformasiPageProps {
  informationList: InformationItem[];
  categories: string[];
  onSelectInfo: (item: InformationItem) => void;
}

export const InformasiPage: React.FC<InformasiPageProps> = ({
  informationList,
  categories,
  onSelectInfo,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const filterOptions = useMemo(() => ['Semua', ...categories], [categories]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return informationList.filter((item) => {
      const matchesCat =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [informationList, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="bg-white rounded-3xl border border-[#E9EDF5] p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold font-display text-[#101735]">
              Informasi Perusahaan
            </h2>
            <p className="text-xs sm:text-sm text-[#101735]/65 mt-1">
              Pengumuman resmi, jadwal operasional, dan agenda kegiatan perusahaan logistik.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#101735]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pengumuman atau jadwal..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#E9EDF5] bg-[#F5F6FA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174BFA]/30 focus:border-[#174BFA]"
            />
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {filterOptions.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
                  active
                    ? 'bg-[#174BFA] text-white'
                    : 'bg-[#F5F6FA] text-[#101735]/75 hover:bg-[#E9EDF5] hover:text-[#101735]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Information Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E9EDF5] p-12 text-center space-y-2">
          <p className="text-base font-bold text-[#101735]">
            Informasi tidak ditemukan
          </p>
          <p className="text-xs sm:text-sm text-[#101735]/65">
            Coba ubah kata kunci pencarian atau pilih kategori informasi lainnya.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-3xl border border-[#E9EDF5] overflow-hidden flex flex-col justify-between shadow-sm hover:border-[#174BFA]/40 transition-colors"
            >
              <div>
                <div className="aspect-[4/3] w-full bg-[#E9EDF5] overflow-hidden">
                  <ImageWithFallback
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 sm:p-6 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#101735]/60 font-medium">
                    <span className="text-[#174BFA] font-bold">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatShortDate(item.publishedAt)}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold font-display text-[#101735] leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#101735]/70 leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>

                  {(item.eventDate || item.location) && (
                    <div className="pt-2 space-y-1 text-xs text-[#101735]/65">
                      {item.eventDate && (
                        <p className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#174BFA] shrink-0" />
                          <span className="truncate">{item.eventDate}</span>
                        </p>
                      )}
                      {item.location && (
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#174BFA] shrink-0" />
                          <span className="truncate">{item.location}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 sm:px-6 pb-5 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectInfo(item)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5F6FA] hover:bg-[#174BFA] text-[#101735] hover:text-white text-xs sm:text-sm font-semibold transition-colors min-h-[42px]"
                >
                  <span>Baca Selengkapnya</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
