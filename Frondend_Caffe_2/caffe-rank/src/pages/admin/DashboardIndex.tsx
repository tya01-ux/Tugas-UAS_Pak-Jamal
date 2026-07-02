import React, { useEffect, useState } from "react";
import {
  Building2,
  Coffee,
  ClipboardList,
  TrendingUp,
  Eye,
  Edit2,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

// ============ TYPES ============

interface MethodSlice {
  method: "SAW" | "WP" | "TOPSIS";
  count: number;
  color: string;
}

interface MonthlyPoint {
  month: string;
  total: number;
}

interface RecentCafe {
  id: number;
  name: string;
  tenant: string;
  lokasi: string;
  createdAt: string;
}

interface Activity {
  id: number;
  icon: "cafe" | "calc" | "edit" | "delete" | "tenant";
  title: string;
  subtitle: string;
  time: string;
}

const METHOD_COLOR: Record<string, string> = {
  SAW: "#C8A27C",
  WP: "#A8C5D6",
  TOPSIS: "#B8D8C8",
};

const ACTIVITY_ICON_MAP = {
  cafe: { bg: "bg-[#FFF4E8]", color: "text-[#C97A2B]" },
  calc: { bg: "bg-blue-50", color: "text-blue-500" },
  edit: { bg: "bg-amber-50", color: "text-amber-500" },
  delete: { bg: "bg-red-50", color: "text-red-400" },
  tenant: { bg: "bg-emerald-50", color: "text-emerald-500" },
};

// ============ COMPONENT ============

const DashboardIndex: React.FC = () => {
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalTenant: 0,
    totalCafe: 0,
    totalCriteria: 0,
  });

  const [methodSlices, setMethodSlices] = useState<MethodSlice[]>([]);
  const [monthly, setMonthly] = useState<MonthlyPoint[]>([]);
  const [recentCafes, setRecentCafes] = useState<RecentCafe[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [tenantsRes, cafesRes, criteriaRes] = await Promise.all([
          fetch("http://localhost:3000/tenants"),
          fetch("http://localhost:3000/cafes"),
          fetch("http://localhost:3000/criterias"),
        ]);

        const tenants = tenantsRes.ok ? await tenantsRes.json() : [];
        const cafes = cafesRes.ok ? await cafesRes.json() : [];
        const criteria = criteriaRes.ok ? await criteriaRes.json() : [];

        setStats({
          totalTenant: Array.isArray(tenants) ? tenants.length : 0,
          totalCafe: Array.isArray(cafes) ? cafes.length : 0,
          totalCriteria: Array.isArray(criteria) ? criteria.length : 0,
        });

        if (Array.isArray(cafes)) {
          const mappedCafes: RecentCafe[] = cafes
            .slice(0, 5)
            .map((c: any) => ({
              id: c.id,
              name: c.name,
              tenant: c.tenant?.name || "—",
              lokasi: c.lokasi || c.address || "—",
              createdAt: c.createdAt,
            }));
          setRecentCafes(mappedCafes);
        }

        // TODO: endpoint /recommendations belum ada di backend.
        // Begitu ada, isi methodSlices & monthly di sini, contoh:
        //
        // const recRes = await fetch("http://localhost:3000/recommendations");
        // const recs = recRes.ok ? await recRes.json() : [];
        //
        // const grouped = recs.reduce((acc: any, r: any) => {
        //   acc[r.method] = (acc[r.method] || 0) + 1;
        //   return acc;
        // }, {});
        // setMethodSlices(
        //   Object.entries(grouped).map(([method, count]) => ({
        //     method,
        //     count: count as number,
        //     color: METHOD_COLOR[method],
        //   }))
        // );

      } catch (err) {
        console.error("Gagal memuat data dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  const totalMethod = methodSlices.reduce((acc, m) => acc + m.count, 0);

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-black text-[#3E2C23] tracking-tight">Dashboard</h1>
        <p className="text-[#8B735C] mt-2">Selamat datang kembali, Admin! Berikut ringkasan sistem hari ini.</p>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Building2 size={22} className="text-[#8B5E3C]" />}
          iconBg="bg-[#F1E9DF]"
          label="Total Tenant"
          value={loading ? "..." : stats.totalTenant}
          desc="Tenant terdaftar"
        />
        <StatCard
          icon={<Coffee size={22} className="text-[#C97A2B]" />}
          iconBg="bg-[#FFF4E8]"
          label="Total Cafe"
          value={loading ? "..." : stats.totalCafe}
          desc="Cafe terdaftar"
        />
        <StatCard
          icon={<ClipboardList size={22} className="text-[#5B8C9A]" />}
          iconBg="bg-[#EAF3F5]"
          label="Total Criteria"
          value={loading ? "..." : stats.totalCriteria}
          desc="Kriteria terdaftar"
        />
        <StatCard
          icon={<TrendingUp size={22} className="text-emerald-600" />}
          iconBg="bg-emerald-50"
          label="Total Rekomendasi"
          value={loading ? "..." : totalMethod}
          desc="Perhitungan dilakukan"
        />
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* DONUT CHART */}
        <div className="bg-white border border-[#E8DED5] rounded-[28px] p-6 shadow-sm">
          <h2 className="font-bold text-[#3E2C23] mb-1">Rekomendasi per Metode</h2>
          <p className="text-xs text-[#8B735C] mb-4">Distribusi perhitungan SAW, WP, TOPSIS</p>

          {totalMethod === 0 ? (
            <div className="py-10 text-center text-[#8B735C] text-sm">
              <TrendingUp size={28} className="mx-auto mb-2 opacity-20" />
              <p>Belum ada data rekomendasi.</p>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <div className="w-36 h-36 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={methodSlices}
                      dataKey="count"
                      nameKey="method"
                      innerRadius={42}
                      outerRadius={62}
                      paddingAngle={3}
                    >
                      {methodSlices.map((slice, i) => (
                        <Cell key={i} fill={slice.color} stroke="none" />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex-1 space-y-2.5">
                {methodSlices.map((slice) => (
                  <div key={slice.method} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="text-[#6F4E37] font-semibold">{slice.method}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#3E2C23]">{slice.count}</span>
                      <span className="text-xs text-[#8B735C]">
                        ({((slice.count / totalMethod) * 100).toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                ))}
                <div className="pt-2 border-t border-[#F0E8DF] flex items-center justify-between text-sm">
                  <span className="text-[#8B735C] font-semibold">Total</span>
                  <span className="font-black text-[#3E2C23]">{totalMethod}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* AREA CHART */}
        <div className="bg-white border border-[#E8DED5] rounded-[28px] p-6 shadow-sm lg:col-span-2">
          <h2 className="font-bold text-[#3E2C23] mb-1">Rekomendasi per Bulan</h2>
          <p className="text-xs text-[#8B735C] mb-4">Tren jumlah perhitungan rekomendasi</p>

          {monthly.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-center text-[#8B735C] text-sm">
              <div>
                <TrendingUp size={28} className="mx-auto mb-2 opacity-20" />
                <p>Belum ada riwayat perhitungan bulanan.</p>
              </div>
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C8A27C" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#C8A27C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: "#8B735C" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#8B735C" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E8DED5",
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#8B5E3C"
                    strokeWidth={2.5}
                    fill="url(#areaFill)"
                    dot={{ r: 4, fill: "#8B5E3C", strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* TABLE + SIDE PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* RECENT CAFES TABLE */}
        <div className="bg-white border border-[#E8DED5] rounded-[28px] overflow-hidden shadow-sm lg:col-span-2">
          <div className="px-6 py-5 border-b border-[#F0E8DF] bg-gradient-to-r from-[#FAF8F5] to-white flex items-center justify-between">
            <h2 className="font-bold text-[#3E2C23]">Data Cafe Terbaru</h2>
            <button className="text-xs font-bold text-[#C97A2B] bg-[#FFF4E8] px-3 py-1.5 rounded-full hover:bg-[#FFE8CC] transition">
              Lihat semua
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#F8F4EF] text-[#6F4E37] text-xs">
                  <th className="p-4 text-left">No</th>
                  <th className="p-4 text-left">Nama Cafe</th>
                  <th className="p-4 text-left">Tenant</th>
                  <th className="p-4 text-left">Lokasi</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-[#8B735C] text-sm">
                      Memuat data...
                    </td>
                  </tr>
                )}

                {!loading && recentCafes.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-[#8B735C] text-sm">
                      <Coffee size={28} className="mx-auto mb-2 opacity-20" />
                      <p>Belum ada data cafe.</p>
                    </td>
                  </tr>
                )}

                {!loading && recentCafes.map((cafe, i) => (
                  <tr key={cafe.id} className="border-b border-[#F4ECE4] hover:bg-[#FCFAF8] transition">
                    <td className="p-4 text-sm font-medium text-[#6F4E37]">{i + 1}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5E3C] to-[#C8A27C] flex items-center justify-center shrink-0">
                          <Coffee size={15} className="text-white" />
                        </div>
                        <span className="font-bold text-sm text-[#3E2C23]">{cafe.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-[#6F4E37]">{cafe.tenant}</td>
                    <td className="p-4 text-sm text-[#8B735C]">{cafe.lokasi}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button className="w-8 h-8 rounded-lg bg-[#F8F4EF] flex items-center justify-center hover:bg-[#EDE2D5] transition">
                          <Eye size={14} />
                        </button>
                        <button className="w-8 h-8 rounded-lg bg-[#FFF4E8] text-[#C97A2B] flex items-center justify-center hover:bg-[#FFE8CC] transition">
                          <Edit2 size={14} />
                        </button>
                        <button className="w-8 h-8 rounded-lg bg-[#FFF1F1] text-red-500 flex items-center justify-center hover:bg-[#FFE3E3] transition">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ACTIVITY PANEL */}
        <div className="bg-white border border-[#E8DED5] rounded-[28px] p-6 shadow-sm">
          <h2 className="font-bold text-[#3E2C23] mb-4">Aktivitas Terakhir</h2>

          {activities.length === 0 ? (
            <div className="py-10 text-center text-[#8B735C] text-sm">
              <UserPlus size={28} className="mx-auto mb-2 opacity-20" />
              <p>Belum ada aktivitas tercatat.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((act) => {
                const cfg = ACTIVITY_ICON_MAP[act.icon];
                return (
                  <div key={act.id} className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
                      <div className={cfg.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#3E2C23] truncate">{act.title}</p>
                      <p className="text-xs text-[#8B735C] truncate">{act.subtitle}</p>
                    </div>
                    <span className="text-xs text-[#C8A27C] font-semibold shrink-0">{act.time}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* INFO BLOCK */}
      <div className="bg-[#FAF6F0] p-6 rounded-[28px] border border-[#F0E8DF] space-y-2">
        <h3 className="font-bold text-sm text-[#3E2C23] flex items-center gap-2">
          <ClipboardList size={15} className="text-[#C97A2B]" />
          Catatan Metode SPK (SAW / WP / TOPSIS)
        </h3>
        <p className="text-xs text-[#8B735C] leading-relaxed max-w-3xl">
          Sistem ini mendukung 3 metode perhitungan: <strong className="text-[#6F4E37]">Simple Additive Weighting (SAW)</strong>,{" "}
          <strong className="text-[#6F4E37]">Weighted Product (WP)</strong>, dan{" "}
          <strong className="text-[#6F4E37]">TOPSIS</strong>. Pastikan setiap kriteria memiliki tipe (COST/BENEFIT) dan
          bobot yang tepat sebelum melakukan perhitungan, agar hasil normalisasi matriks tetap valid.
        </p>
      </div>
    </div>
  );
};

// ============ SUB COMPONENT ============

interface StatCardProps {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string | number;
  desc: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, iconBg, label, value, desc }) => (
  <div className="bg-white border border-[#E8DED5] rounded-[24px] p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition">
    <div className={`w-12 h-12 rounded-2xl ${iconBg} flex items-center justify-center shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-[#8B735C] font-medium">{label}</p>
      <p className="text-2xl font-black text-[#3E2C23] mt-0.5">{value}</p>
      <p className="text-[10px] text-[#C8A27C] font-semibold">{desc}</p>
    </div>
  </div>
);

export default DashboardIndex;