import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Star, Search, MapPin, Loader2, SlidersHorizontal, X,
  ArrowUpDown, Wallet, Compass, Tag, GitCompare, Check,
  ChevronRight, Trophy,
} from "lucide-react";
import { useCafeStore, type Cafe, type CafeValue } from "../store/useCaffeStore";

// ============ HELPERS ============
function findCriteriaValue(cafe: Cafe, keyword: string): number | null {
  const entry = cafe.values?.find(
    (v: CafeValue) =>
      v.criteria?.code?.toLowerCase().includes(keyword) ||
      v.criteria?.name?.toLowerCase().includes(keyword)
  );
  return entry ? entry.value : null;
}

function getCafeRating(cafe: Cafe): number | null {
  const rating = findCriteriaValue(cafe, "rating");
  if (rating !== null) return rating;
  const benefitValues = cafe.values?.filter((v: CafeValue) => v.criteria?.type === "BENEFIT") ?? [];
  if (!benefitValues.length) return null;
  const avg = benefitValues.reduce((sum: number, v: CafeValue) => sum + v.value, 0) / benefitValues.length;
  return Math.min(5, Math.round(avg * 10) / 10);
}

function getCafeHarga(cafe: Cafe): number | null {
  return findCriteriaValue(cafe, "harga") ?? findCriteriaValue(cafe, "price");
}

function getCafeJarak(cafe: Cafe): number | null {
  return findCriteriaValue(cafe, "jarak") ?? findCriteriaValue(cafe, "distance");
}

function formatHargaRange(cafe: Cafe): string {
  const harga = getCafeHarga(cafe);
  if (harga === null || harga === 0) return "Harga belum tersedia";
  const min = Math.floor(harga / 1000) * 1000;
  const max = min + 25000;
  return `Rp${min.toLocaleString("id-ID")} – Rp${max.toLocaleString("id-ID")}`;
}

const EXCLUDED_KEYWORDS = ["rating", "harga", "price", "jarak", "distance"];
function isFacilityCriteria(name: string) {
  const lower = name.toLowerCase();
  return !EXCLUDED_KEYWORDS.some((k) => lower.includes(k));
}
function cafeHasFacility(cafe: Cafe, facilityName: string) {
  return cafe.values?.some((v: CafeValue) => v.criteria?.name === facilityName && v.value > 0);
}

type SortOption = "" | "terdekat" | "rating" | "harga_asc" | "harga_desc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "terdekat", label: "Terdekat" },
  { value: "rating", label: "Rating Tertinggi" },
  { value: "harga_asc", label: "Harga Terendah" },
  { value: "harga_desc", label: "Harga Tertinggi" },
];

const MAX_HARGA = 100000;
const MAX_JARAK = 10;
const MAX_COMPARE = 3;

interface FilterState {
  sort: SortOption;
  lokasi: string;
  maxHarga: number;
  minRating: number;
  maxJarak: number;
  facilities: string[];
}

const DEFAULT_FILTER: FilterState = {
  sort: "",
  lokasi: "",
  maxHarga: MAX_HARGA,
  minRating: 0,
  maxJarak: MAX_JARAK,
  facilities: [],
};

// ============ COMPARE MODAL ============
function CompareModal({
  cafes,
  onClose,
}: {
  cafes: Cafe[];
  onClose: () => void;
}) {
  // Kumpulkan semua nama kriteria dari semua cafe yang dibandingkan
  const allCriteriaNames = useMemo(() => {
    const set = new Set<string>();
    cafes.forEach((cafe: Cafe) => {
      cafe.values?.forEach((v: CafeValue) => {
        if (v.criteria?.name) set.add(v.criteria.name);
      });
    });
    return Array.from(set);
  }, [cafes]);

  const getValue = (cafe: Cafe, criteriaName: string): number | null => {
    const entry = cafe.values?.find((v: CafeValue) => v.criteria?.name === criteriaName);
    return entry ? entry.value : null;
  };

  const getBestIdx = (criteriaName: string, type: "BENEFIT" | "COST" | undefined): number => {
    const vals = cafes.map((c: Cafe) => getValue(c, criteriaName));
    if (vals.every((v) => v === null)) return -1;
    if (type === "COST") {
      const min = Math.min(...(vals.filter((v) => v !== null) as number[]));
      return vals.findIndex((v) => v === min);
    }
    const max = Math.max(...(vals.filter((v) => v !== null) as number[]));
    return vals.findIndex((v) => v === max);
  };

  // Rekomendasi terbaik dihitung lokal dari jumlah kriteria yang diunggulin
  // tiap cafe (Harga & Jarak dihitung sebagai COST, sisanya ikut tipe aslinya).
  // Tidak ada panggilan AI/API di sini — murni perhitungan dari data kriteria.
  const recommendation = useMemo(() => {
    const rows: { name: string; type: "BENEFIT" | "COST"; getVal: (c: Cafe) => number | null }[] = [
      { name: "Harga", type: "COST", getVal: getCafeHarga },
      { name: "Jarak", type: "COST", getVal: getCafeJarak },
      ...allCriteriaNames.map((name) => {
        const type =
          cafes.flatMap((c) => c.values ?? []).find((v) => v.criteria?.name === name)?.criteria?.type ??
          "BENEFIT";
        return { name, type, getVal: (c: Cafe) => getValue(c, name) };
      }),
    ];

    const wins = cafes.map(() => 0);
    let totalComparable = 0;

    rows.forEach((row) => {
      const vals = cafes.map((c) => row.getVal(c));
      const validVals = vals.filter((v): v is number => v !== null);
      if (validVals.length < 2) return;
      totalComparable++;
      const best = row.type === "COST" ? Math.min(...validVals) : Math.max(...validVals);
      const bestIdx = vals.findIndex((v) => v === best);
      if (bestIdx !== -1) wins[bestIdx]++;
    });

    if (totalComparable === 0) return null;

    const maxWin = Math.max(...wins);
    if (maxWin === 0) return null;

    const winnerIdx = wins.indexOf(maxWin);
    return { winnerIdx, winCount: maxWin, totalComparable };
  }, [cafes, allCriteriaNames]);

  const winnerCafe = recommendation ? cafes[recommendation.winnerIdx] : null;
  const isWinnerCol = (cafeId: number) => winnerCafe?.id === cafeId;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-[28px] shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#F0E8DF] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FFF4E8] flex items-center justify-center">
              <GitCompare size={18} className="text-[#C97A2B]" />
            </div>
            <div>
              <h2 className="font-black text-[#2A1E14] text-xl">Perbandingan Cafe</h2>
              <p className="text-xs text-[#8A7A66]">{cafes.length} cafe dipilih</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#F8F4EF] flex items-center justify-center hover:bg-[#EDE2D5] transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Banner rekomendasi terbaik — murni dari hasil hitung kriteria */}
        {winnerCafe && recommendation && (
          <div className="mx-6 mt-5 flex items-center gap-3 rounded-2xl border border-[#F0D5B0] bg-[#FFF8E8] px-5 py-4 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBEFE0] text-[#D4A24C]">
              <Trophy size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-[#9C5419]">
                Rekomendasi Terbaik
              </p>
              <p className="text-base font-black text-[#2A1E14]">{winnerCafe.name}</p>
              <p className="text-xs text-[#8A7A66]">
                Unggul di {recommendation.winCount} dari {recommendation.totalComparable} kriteria
              </p>
            </div>
          </div>
        )}

        {/* Scrollable body */}
        <div className="overflow-auto flex-1 mt-2">
          <table className="w-full min-w-[600px]">

            {/* Cafe headers */}
            <thead>
              <tr>
                <th className="sticky left-0 bg-[#F8F4EF] px-5 py-4 text-left text-xs font-bold text-[#6F4E37] uppercase tracking-wider w-36">
                  Kriteria
                </th>
                {cafes.map((cafe) => {
                  const rating = getCafeRating(cafe);
                  const isWinner = isWinnerCol(cafe.id);
                  return (
                    <th
                      key={cafe.id}
                      className={`px-5 py-4 text-center border-l border-[#F0E8DF] ${
                        isWinner ? "bg-[#FFFBF0]" : "bg-[#FAF8F5]"
                      }`}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className={`w-16 h-16 rounded-2xl overflow-hidden bg-[#F0E8DF] shrink-0 ${
                            isWinner ? "ring-2 ring-[#D4A24C]" : ""
                          }`}
                        >
                          <img
                            src={cafe.image || "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=200&q=80"}
                            alt={cafe.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className={`flex items-center gap-1 font-black text-sm ${isWinner ? "text-[#9C5419]" : "text-[#2A1E14]"}`}>
                          {isWinner && <Trophy size={12} className="text-[#D4A24C]" />}
                          {cafe.name}
                        </p>
                        {rating !== null && (
                          <div className="flex items-center gap-1 text-xs font-bold text-[#C97A2B]">
                            <Star size={11} className="fill-[#D4A24C] text-[#D4A24C]" />
                            {rating.toFixed(1)}
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-xs text-[#8A7A66]">
                          <MapPin size={11} />
                          {cafe.lokasi || "—"}
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {/* Harga row */}
              <tr className="border-t border-[#F0E8DF]">
                <td className="sticky left-0 bg-white px-5 py-4 text-sm font-bold text-[#6F4E37]">
                  Harga
                </td>
                {cafes.map((cafe) => (
                  <td
                    key={cafe.id}
                    className={`px-5 py-4 text-center border-l border-[#F0E8DF] text-sm text-[#2A1E14] ${
                      isWinnerCol(cafe.id) ? "bg-[#FFFBF0]" : ""
                    }`}
                  >
                    {formatHargaRange(cafe)}
                  </td>
                ))}
              </tr>

              {/* Jarak row */}
              <tr className="border-t border-[#F0E8DF]">
                <td className="sticky left-0 bg-[#FDFCFA] px-5 py-4 text-sm font-bold text-[#6F4E37]">
                  Jarak
                </td>
                {cafes.map((cafe) => {
                  const jarak = getCafeJarak(cafe);
                  const vals = cafes.map((c) => getCafeJarak(c));
                  const validVals = vals.filter((v): v is number => v !== null);
                  const min = validVals.length ? Math.min(...validVals) : null;
                  const isBest = jarak !== null && min !== null && jarak === min;
                  return (
                    <td
                      key={cafe.id}
                      className={`px-5 py-4 text-center border-l border-[#F0E8DF] ${
                        isWinnerCol(cafe.id) ? "bg-[#FFFBF0]" : "bg-[#FDFCFA]"
                      }`}
                    >
                      <span className={`text-sm font-bold ${isBest ? "text-green-600" : "text-[#2A1E14]"}`}>
                        {jarak !== null ? `${jarak} km` : "—"}
                      </span>
                      {isBest && <Trophy size={12} className="inline ml-1 text-green-500" />}
                    </td>
                  );
                })}
              </tr>

              {/* Kriteria rows */}
              {allCriteriaNames.map((criteriaName, i) => {
                const type = cafes
                  .flatMap((c) => c.values ?? [])
                  .find((v) => v.criteria?.name === criteriaName)
                  ?.criteria?.type;

                const bestIdx = getBestIdx(criteriaName, type);
                const rowBg = i % 2 === 0 ? "" : "bg-[#FDFCFA]";

                return (
                  <tr key={criteriaName} className={`border-t border-[#F0E8DF] ${rowBg}`}>
                    <td className={`sticky left-0 px-5 py-4 text-sm font-bold text-[#6F4E37] ${i % 2 === 0 ? "bg-white" : "bg-[#FDFCFA]"}`}>
                      <div>
                        {criteriaName}
                        <span className={`ml-1.5 text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                          type === "BENEFIT"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-500"
                        }`}>
                          {type}
                        </span>
                      </div>
                    </td>
                    {cafes.map((cafe, idx) => {
                      const val = getValue(cafe, criteriaName);
                      const isBest = idx === bestIdx && val !== null;
                      return (
                        <td
                          key={cafe.id}
                          className={`px-5 py-4 text-center border-l border-[#F0E8DF] ${
                            isWinnerCol(cafe.id) ? "bg-[#FFFBF0]" : ""
                          }`}
                        >
                          <span className={`text-sm font-bold ${isBest ? "text-green-600" : "text-[#2A1E14]"}`}>
                            {val !== null ? val : "—"}
                          </span>
                          {isBest && <Trophy size={12} className="inline ml-1 text-green-500" />}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-6 py-4 border-t border-[#F0E8DF] bg-[#FAF8F5] flex items-center justify-between">
          <p className="text-xs text-[#8A7A66]">
            🏆 = nilai terbaik untuk kriteria tersebut
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-2xl bg-[#2A1E14] text-white font-bold text-sm hover:opacity-90 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ MAIN COMPONENT ============
export default function CafeList() {
  const navigate = useNavigate();
  const { cafes, isLoading, fetchCafes } = useCafeStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Compare state
  const [compareMode, setCompareMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  useEffect(() => {
    fetchCafes();
  }, [fetchCafes]);

  // Reset pilihan saat mode dimatikan
  const handleToggleCompare = () => {
    setCompareMode((prev) => {
      if (prev) setSelectedIds([]);
      return !prev;
    });
  };

  const handleSelectCafe = (id: number) => {
    if (!compareMode) return;
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARE) return prev; // max 3
      return [...prev, id];
    });
  };

  const selectedCafes = cafes.filter((c: Cafe) => selectedIds.includes(c.id));

  const facilityOptions = useMemo(() => {
    const set = new Set<string>();
    cafes.forEach((cafe: Cafe) => {
      cafe.values?.forEach((v: CafeValue) => {
        const name = v.criteria?.name?.trim();
        if (name && isFacilityCriteria(name)) set.add(name);
      });
    });
    return Array.from(set);
  }, [cafes]);

  const filteredCafes = useMemo(() => {
    let result = cafes.filter((cafe: Cafe) => {
      const matchSearch = cafe.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchLokasi =
        filters.lokasi === "" || (cafe.lokasi ?? "").toLowerCase() === filters.lokasi.toLowerCase();
      const harga = getCafeHarga(cafe);
      const matchHarga = harga === null || harga <= filters.maxHarga;
      const rating = getCafeRating(cafe);
      const matchRating = filters.minRating === 0 || (rating ?? 0) >= filters.minRating;
      const jarak = getCafeJarak(cafe);
      const matchJarak = jarak === null || jarak <= filters.maxJarak;
      const matchFacilities = filters.facilities.every((f) => cafeHasFacility(cafe, f));
      return matchSearch && matchLokasi && matchHarga && matchRating && matchJarak && matchFacilities;
    });

    if (filters.sort === "rating") result = [...result].sort((a: Cafe, b: Cafe) => (getCafeRating(b) ?? 0) - (getCafeRating(a) ?? 0));
    else if (filters.sort === "harga_asc") result = [...result].sort((a: Cafe, b: Cafe) => (getCafeHarga(a) ?? Infinity) - (getCafeHarga(b) ?? Infinity));
    else if (filters.sort === "harga_desc") result = [...result].sort((a: Cafe, b: Cafe) => (getCafeHarga(b) ?? -Infinity) - (getCafeHarga(a) ?? -Infinity));
    else if (filters.sort === "terdekat") result = [...result].sort((a: Cafe, b: Cafe) => (getCafeJarak(a) ?? Infinity) - (getCafeJarak(b) ?? Infinity));

    return result;
  }, [cafes, searchQuery, filters]);

  const activeFilterCount =
    (filters.sort ? 1 : 0) +
    (filters.lokasi ? 1 : 0) +
    (filters.maxHarga < MAX_HARGA ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.maxJarak < MAX_JARAK ? 1 : 0) +
    filters.facilities.length;

  const toggleFacility = (name: string) => {
    setFilters((f) => ({
      ...f,
      facilities: f.facilities.includes(name) ? f.facilities.filter((x) => x !== name) : [...f.facilities, name],
    }));
  };

  const FilterPanel = () => (
    <div className="space-y-7">
      {/* Urutkan */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-[#2A1E14]">
          <ArrowUpDown size={15} />
          <p className="text-xs font-bold uppercase tracking-wide">Urutkan</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {SORT_OPTIONS.map((opt) => {
            const active = filters.sort === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, sort: active ? "" : opt.value }))}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active ? "border-[#2A1E14] bg-[#2A1E14] text-white" : "border-[#E8DED5] bg-[#FAF8F5] text-[#6B5C4D] hover:border-[#C9B8A2]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lokasi */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-[#2A1E14]">
          <MapPin size={15} />
          <p className="text-xs font-bold uppercase tracking-wide">Lokasi</p>
        </div>
        <select
          value={filters.lokasi}
          onChange={(e) => setFilters((f) => ({ ...f, lokasi: e.target.value }))}
          className="w-full rounded-xl border border-[#E8DED5] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#2A1E14] focus:border-[#2A1E14] focus:outline-none"
        >
          <option value="">Semua Lokasi</option>
          <option value="semarang">Semarang</option>
          <option value="tegal">Tegal</option>
          <option value="pekalongan">Pekalongan</option>
        </select>
      </div>

      {/* Rentang Harga */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[#2A1E14]">
          <div className="flex items-center gap-2">
            <Wallet size={15} />
            <p className="text-xs font-bold uppercase tracking-wide">Rentang Harga</p>
          </div>
          <span className="rounded-full bg-[#FBEFE0] px-2.5 py-0.5 text-xs font-bold text-[#9C5419]">
            Rp{filters.maxHarga.toLocaleString("id-ID")}
          </span>
        </div>
        <div className="rounded-xl bg-[#FAF8F5] p-3.5">
          <input
            type="range" min={0} max={MAX_HARGA} step={5000} value={filters.maxHarga}
            onChange={(e) => setFilters((f) => ({ ...f, maxHarga: Number(e.target.value) }))}
            className="w-full accent-[#2A1E14]"
          />
          <div className="mt-1 flex justify-between text-[11px] text-[#8A7A66]">
            <span>Rp0</span><span>Rp{MAX_HARGA.toLocaleString("id-ID")}</span>
          </div>
        </div>
      </div>

      {/* Rating */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-[#2A1E14]">
          <Star size={15} />
          <p className="text-xs font-bold uppercase tracking-wide">Rating Minimal</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#FAF8F5] p-3.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button"
              onClick={() => setFilters((f) => ({ ...f, minRating: f.minRating === n ? 0 : n }))}
              className="transition active:scale-90"
            >
              <Star size={22} className={n <= filters.minRating ? "fill-[#D4A24C] text-[#D4A24C]" : "fill-transparent text-[#D9C8B4]"} />
            </button>
          ))}
          {filters.minRating > 0 && (
            <span className="ml-1 text-xs font-semibold text-[#8A7A66]">{filters.minRating}+ keatas</span>
          )}
        </div>
      </div>

      {/* Jarak */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[#2A1E14]">
          <div className="flex items-center gap-2">
            <Compass size={15} />
            <p className="text-xs font-bold uppercase tracking-wide">Jarak (km)</p>
          </div>
          <span className="rounded-full bg-[#FBEFE0] px-2.5 py-0.5 text-xs font-bold text-[#9C5419]">
            {filters.maxJarak} km
          </span>
        </div>
        <div className="rounded-xl bg-[#FAF8F5] p-3.5">
          <input
            type="range" min={0} max={MAX_JARAK} step={0.5} value={filters.maxJarak}
            onChange={(e) => setFilters((f) => ({ ...f, maxJarak: Number(e.target.value) }))}
            className="w-full accent-[#2A1E14]"
          />
          <div className="mt-1 flex justify-between text-[11px] text-[#8A7A66]">
            <span>0 km</span><span>{MAX_JARAK} km</span>
          </div>
        </div>
      </div>

      {/* Fasilitas */}
      {facilityOptions.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-[#2A1E14]">
            <Tag size={15} />
            <p className="text-xs font-bold uppercase tracking-wide">Fasilitas</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {facilityOptions.map((name) => {
              const active = filters.facilities.includes(name);
              return (
                <button key={name} type="button" onClick={() => toggleFacility(name)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active ? "border-[#2A1E14] bg-[#2A1E14] text-white" : "border-[#E8DED5] bg-[#FAF8F5] text-[#6B5C4D] hover:border-[#C9B8A2]"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <section className="min-h-screen bg-[#F7F3EC] py-10 px-6 md:px-12">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="max-w-xl">
            <h1 className="font-serif text-3xl font-black text-[#2A1E14] md:text-4xl">
              Jelajahi Semua Cafe
            </h1>
            <p className="mt-1 text-sm text-[#8A7A66]">
              Temukan tempat ternyaman untuk produktivitas atau sekadar bersantai.
            </p>
          </div>

          {/* Toggle Mode Bandingkan */}
          <div className="flex items-center gap-3 bg-white border border-[#E8DED5] rounded-2xl px-4 py-3 shadow-sm shrink-0">
            <GitCompare size={16} className={compareMode ? "text-[#C97A2B]" : "text-[#8A7A66]"} />
            <span className={`text-sm font-semibold ${compareMode ? "text-[#2A1E14]" : "text-[#8A7A66]"}`}>
              Mode Bandingkan
            </span>
            {/* Toggle switch */}
            <button
              type="button"
              onClick={handleToggleCompare}
              className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
                compareMode ? "bg-[#C97A2B]" : "bg-[#D9C8B4]"
              }`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${
                compareMode ? "translate-x-5" : "translate-x-0"
              }`} />
            </button>
          </div>
        </div>

        {/* Mode Bandingkan — hint bar */}
        {compareMode && (
          <div className="flex items-center justify-between gap-4 bg-[#FFF4E8] border border-[#F0D5B0] rounded-2xl px-5 py-3">
            <div className="flex items-center gap-2 text-[#C97A2B]">
              <GitCompare size={16} />
              <p className="text-sm font-semibold">
                {selectedIds.length === 0
                  ? "Pilih cafe yang ingin dibandingkan (maks. 3)"
                  : `${selectedIds.length} dari ${MAX_COMPARE} cafe dipilih`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selectedIds.length > 1 && (
                <button
                  onClick={() => setShowCompareModal(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C97A2B] text-white text-xs font-bold hover:opacity-90 transition"
                >
                  Bandingkan
                  <ChevronRight size={14} />
                </button>
              )}
              {selectedIds.length > 0 && (
                <button
                  onClick={() => setSelectedIds([])}
                  className="px-3 py-2 rounded-xl bg-white border border-[#E8DED5] text-xs font-semibold text-[#6F4E37] hover:bg-[#F8F4EF] transition"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        )}

        {/* Search + Filter button */}
        <div className="flex gap-3">
          <div className="relative flex-1 rounded-xl border border-[#E8DED5] bg-white">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A7A66]" size={18} />
            <input
              type="text"
              placeholder="Cari nama cafe..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent py-3 pl-10 pr-4 text-sm text-[#2A1E14] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            className="relative flex items-center justify-center rounded-xl border border-[#E8DED5] bg-white px-4 py-3 text-[#2A1E14] hover:bg-[#FAF8F5] transition"
          >
            <SlidersHorizontal size={18} />
            {activeFilterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#D4A24C] text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Filter Modal */}
        {isFilterOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div className="absolute inset-0 bg-black/40" onClick={() => setIsFilterOpen(false)} />
            <div className="relative ml-auto h-full w-[85%] max-w-sm overflow-y-auto bg-white p-5 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-base font-bold text-[#2A1E14]">Filter Cafe</p>
                <button onClick={() => setIsFilterOpen(false)}>
                  <X size={20} className="text-[#6B5C4D]" />
                </button>
              </div>
              <FilterPanel />
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="mt-6 w-full rounded-xl bg-[#2A1E14] py-3 text-sm font-semibold text-white"
              >
                Terapkan Filter
              </button>
            </div>
          </div>
        )}

        {/* Grid Cafe */}
        <div>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-20 text-[#8A7A66]">
              <Loader2 className="animate-spin text-[#2A1E14]" size={32} />
              <span className="text-sm font-medium">Memuat daftar cafe...</span>
            </div>
          ) : filteredCafes.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#8A7A66]">
              Tidak ada cafe yang cocok dengan filter kamu.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredCafes.map((cafe) => {
                const rating = getCafeRating(cafe);
                const isSelected = selectedIds.includes(cafe.id);
                const isMaxReached = selectedIds.length >= MAX_COMPARE && !isSelected;

                return (
                  <div
                    key={cafe.id}
                    onClick={() =>
                      compareMode ? handleSelectCafe(cafe.id) : navigate(`/cafes/${cafe.id}`)
                    }
                    className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 bg-white shadow-sm transition
                      ${compareMode
                        ? isSelected
                          ? "border-[#C97A2B] shadow-[0_0_0_3px_rgba(201,122,43,0.15)] -translate-y-1"
                          : isMaxReached
                            ? "border-[#E8DED5] opacity-50 cursor-not-allowed"
                            : "border-[#E8DED5] hover:border-[#C8A27C] hover:-translate-y-1 hover:shadow-lg"
                        : "border-[#E8DED5] hover:-translate-y-1 hover:shadow-lg"
                      }`}
                  >
                    <div className="relative h-48 w-full overflow-hidden bg-[#F0E8DF]">
                      <img
                        src={cafe.image || "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=500&q=80"}
                        alt={cafe.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      {/* Rating badge */}
                      <div className="absolute top-3 right-3 flex items-center gap-1 rounded-lg bg-white/90 px-2 py-1 text-xs font-bold text-[#2A1E14]">
                        <Star size={12} className="fill-[#D4A24C] text-[#D4A24C]" />
                        {rating !== null ? rating.toFixed(1) : "Baru"}
                      </div>

                      {/* Compare checkbox */}
                      {compareMode && (
                        <div className={`absolute top-3 left-3 w-7 h-7 rounded-lg border-2 flex items-center justify-center transition ${
                          isSelected
                            ? "bg-[#C97A2B] border-[#C97A2B]"
                            : "bg-white/90 border-[#D9C8B4]"
                        }`}>
                          {isSelected && <Check size={14} className="text-white" />}
                        </div>
                      )}

                      {/* Selected overlay */}
                      {compareMode && isSelected && (
                        <div className="absolute inset-0 bg-[#C97A2B]/10" />
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between space-y-3 p-5">
                      <div>
                        <h4 className={`line-clamp-1 font-serif text-lg font-bold transition ${
                          compareMode && isSelected ? "text-[#C97A2B]" : "text-[#2A1E14] group-hover:text-[#B5651D]"
                        }`}>
                          {cafe.name}
                        </h4>
                        <div className="mt-1 flex items-center gap-1 text-xs text-[#8A7A66]">
                          <MapPin size={12} />
                          <span>{cafe.lokasi || cafe.address}</span>
                        </div>
                        <p className="mt-2 font-mono text-sm font-bold text-[#2A1E14]">
                          {formatHargaRange(cafe)}
                        </p>
                      </div>

                      {/* Compare mode — tombol tambah/hapus */}
                      {compareMode && (
                        <div className={`w-full py-2 rounded-xl text-xs font-bold text-center transition ${
                          isSelected
                            ? "bg-[#FFF4E8] text-[#C97A2B]"
                            : isMaxReached
                              ? "bg-[#F8F4EF] text-[#C8A27C]"
                              : "bg-[#FAF8F5] text-[#6F4E37]"
                        }`}>
                          {isSelected ? "✓ Dipilih" : isMaxReached ? "Maks. 3 cafe" : "+ Pilih untuk bandingkan"}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sticky bar saat ada yang dipilih di compare mode */}
      {compareMode && selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          <div className="flex items-center gap-3 bg-[#2A1E14] text-white rounded-2xl px-5 py-3.5 shadow-2xl">
            <div className="flex -space-x-2">
              {selectedCafes.map((cafe) => (
                <div key={cafe.id} className="w-8 h-8 rounded-full border-2 border-[#2A1E14] overflow-hidden bg-[#F0E8DF]">
                  <img
                    src={cafe.image || "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=100&q=80"}
                    alt={cafe.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
            <span className="text-sm font-semibold">
              {selectedIds.length} cafe dipilih
            </span>
            {selectedIds.length > 1 && (
              <button
                onClick={() => setShowCompareModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C97A2B] text-white text-xs font-bold hover:opacity-90 transition"
              >
                <GitCompare size={14} />
                Bandingkan
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {showCompareModal && selectedCafes.length > 1 && (
        <CompareModal
          cafes={selectedCafes}
          onClose={() => setShowCompareModal(false)}
        />
      )}
    </section>
  );
}