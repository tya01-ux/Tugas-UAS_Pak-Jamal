import React, { useEffect, useState } from "react";
import {
  User as UserIcon,
  Mail,
  Phone,
  ShieldCheck,
  Pencil,
  X,
  Loader2,
  History,
  LogOut,
  Trash2,
  Trophy,
  Coffee,
  Heart,
  Activity,
  MapPin,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useRecommendationStore } from "../store/useReqomendation";
import { useFavoriteStore } from "../store/useFavoriteStore";
import { useActivityLogStore } from "../store/useActivityLogStore";

const METHOD_BADGE: Record<string, string> = {
  SAW: "bg-[#FFF4E8] text-[#C97A2B]",
  WP: "bg-blue-50 text-blue-600",
  TOPSIS: "bg-emerald-50 text-emerald-600",
};

// Mapping action -> warna icon biar tiap jenis aktivitas keliatan beda
const ACTION_COLOR: Record<string, string> = {
  CREATE_CAFE: "bg-emerald-50 text-emerald-600",
  UPDATE_CAFE: "bg-amber-50 text-amber-600",
  DELETE_CAFE: "bg-red-50 text-red-500",
  ADD_FAVORITE: "bg-pink-50 text-pink-500",
  REMOVE_FAVORITE: "bg-gray-100 text-gray-500",
};

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuthStore();
  const {
    recommendations,
    isLoading,
    fetchRecommendations,
    deleteRecommendation,
  } = useRecommendationStore();

  const {
    favorites,
    isLoading: isFavoritesLoading,
    fetchFavorites,
    removeFavorite,
  } = useFavoriteStore();

  const {
    logs,
    isLoading: isLogsLoading,
    fetchLogs,
  } = useActivityLogStore();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  useEffect(() => {
    if (user) {
      fetchRecommendations();
      fetchFavorites(user.id);
      fetchLogs(user.id, 10);
    }
  }, [user?.id]);

  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FDFBF7]">
        <div className="text-center space-y-3">
          <p className="text-[#8B735C]">Kamu belum login.</p>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#8B5E3C] to-[#C8A27C] text-white font-bold"
          >
            Login Sekarang
          </button>
        </div>
      </div>
    );
  }

  const openEdit = () => {
    setFormData({ name: user.name, email: user.email, phone: user.phone || "" });
    setFormError(null);
    setIsEditOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormError(null);
    try {
      await updateProfile(formData);
      setIsEditOpen(false);
    } catch (err: any) {
      setFormError(err.message || "Gagal memperbarui profil.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    if (confirm("Yakin ingin logout?")) {
      logout();
      navigate("/login");
    }
  };

  const handleDeleteHistory = async (id: number) => {
    if (confirm("Hapus riwayat rekomendasi ini?")) {
      await deleteRecommendation(id);
    }
  };

  const handleRemoveFavorite = async (cafeId: number) => {
    if (confirm("Hapus cafe ini dari favorit?")) {
      await removeFavorite(user.id, cafeId);
    }
  };

  // Format waktu relatif sederhana, biar log keliatan lebih hidup ("5 menit lalu" dst)
  const formatRelativeTime = (dateStr: string) => {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Baru saja";
    if (diffMin < 60) return `${diffMin} menit lalu`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} jam lalu`;
    const diffDay = Math.floor(diffHour / 24);
    return `${diffDay} hari lalu`;
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] pt-12 pb-20 px-6 md:px-12">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* HEADER PROFIL */}
        <div className="relative bg-white border border-[#E8DED5] rounded-[28px] p-6 md:p-8 shadow-sm overflow-hidden">
          <svg
            className="absolute -left-2 top-1/2 -translate-y-1/2 w-40 h-40 text-[#F0E4D8] opacity-70 pointer-events-none select-none"
            viewBox="0 0 200 200"
            fill="none"
          >
            <path
              d="M30 100 Q20 60 50 30 Q80 5 110 25 Q130 40 120 65 Q140 60 150 80 Q160 105 140 120 Q150 140 130 150 Q105 165 85 145 Q65 160 45 140 Q25 120 35 100 Z"
              fill="currentColor"
            />
            <ellipse cx="70" cy="90" rx="10" ry="16" fill="currentColor" opacity="0.6" />
            <ellipse cx="100" cy="120" rx="8" ry="13" fill="currentColor" opacity="0.5" />
          </svg>

          <div className="relative flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex items-start gap-5">
              <div className="relative shrink-0">
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-[#8B5E3C] to-[#C8A27C] flex items-center justify-center text-white font-black text-3xl md:text-4xl shadow-md">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <button
                  onClick={openEdit}
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white border border-[#E8DED5] flex items-center justify-center shadow-sm hover:bg-[#FAF8F5] transition"
                  aria-label="Edit profil"
                >
                  <Pencil size={13} className="text-[#8B5E3C]" />
                </button>
              </div>

              <div className="pt-1">
                <h1 className="text-2xl md:text-3xl font-black text-[#3E2C23]">{user.name}</h1>
                <span className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-black bg-[#FFF4E8] text-[#C97A2B]">
                  <ShieldCheck size={11} />
                  {user.role}
                </span>
                <p className="text-sm text-[#8B735C] italic mt-3 max-w-sm leading-relaxed">
                  "Coffee is not just a drink, it's a moment of comfort in a busy day."
                </p>
              </div>
            </div>

            <div className="flex gap-2 shrink-0">
              <button
                onClick={openEdit}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl border-2 border-[#E8DED5] text-[#6F4E37] font-bold text-sm hover:bg-[#FAF8F5] transition"
              >
                <Pencil size={15} />
                Edit Profil
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#3E2C23] text-white font-bold text-sm hover:bg-[#2B1E17] transition"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            <div className="flex items-center gap-3 px-4 py-3 bg-[#FAF8F5] rounded-2xl border border-[#E8DED5]">
              <Mail size={16} className="text-[#C8A27C] shrink-0" />
              <div>
                <p className="text-[10px] text-[#8B735C] font-semibold uppercase tracking-wider">Email</p>
                <p className="text-sm font-bold text-[#3E2C23]">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 bg-[#FAF8F5] rounded-2xl border border-[#E8DED5]">
              <Phone size={16} className="text-[#C8A27C] shrink-0" />
              <div>
                <p className="text-[10px] text-[#8B735C] font-semibold uppercase tracking-wider">No HP</p>
                <p className="text-sm font-bold text-[#3E2C23]">{user.phone || "—"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ⬇️ CAFE FAVORIT */}
        <div className="bg-white border border-[#E8DED5] rounded-[28px] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#F0E8DF] bg-gradient-to-r from-[#FAF8F5] to-white flex items-center gap-2">
            <Heart size={18} className="text-pink-500" />
            <h2 className="font-bold text-[#3E2C23]">Cafe Favorit Saya</h2>
          </div>

          {isFavoritesLoading ? (
            <div className="py-12 flex justify-center">
              <Loader2 size={24} className="animate-spin text-[#C8A27C]" />
            </div>
          ) : favorites.length === 0 ? (
            <div className="py-12 text-center text-[#8B735C] text-sm">
              <Heart size={28} className="mx-auto mb-2 opacity-20" />
              Belum ada cafe favorit. Tandai cafe favoritmu di halaman daftar cafe!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5">
              {favorites.map((fav) => (
                <div
                  key={fav.id}
                  onClick={() => navigate(`/cafes/${fav.cafe.id}`)}
                  className="flex items-center gap-3 p-3 rounded-2xl border border-[#F0E8DF] bg-[#FCFAF8] hover:bg-[#FAF8F5] transition cursor-pointer group"
                >
                  <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#F0E8DF]">
                    {fav.cafe.image ? (
                      <img
                        src={fav.cafe.image}
                        alt={fav.cafe.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Coffee size={18} className="text-[#C8A27C]" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#3E2C23] text-sm truncate group-hover:text-[#8B5E3C] transition">
                      {fav.cafe.name}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-[#8B735C] truncate">
                      <MapPin size={11} className="shrink-0" />
                      {fav.cafe.lokasi || fav.cafe.address}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFavorite(fav.cafe.id);
                    }}
                    className="w-9 h-9 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center hover:bg-pink-100 transition shrink-0"
                  >
                    <Heart size={15} className="fill-pink-500" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIWAYAT REKOMENDASI (sudah ada sebelumnya) */}
        <div className="bg-white border border-[#E8DED5] rounded-[28px] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#F0E8DF] bg-gradient-to-r from-[#FAF8F5] to-white flex items-center gap-2">
            <History size={18} className="text-[#8B5E3C]" />
            <h2 className="font-bold text-[#3E2C23]">Riwayat Rekomendasi Saya</h2>
          </div>

          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Loader2 size={24} className="animate-spin text-[#C8A27C]" />
            </div>
          ) : recommendations.length === 0 ? (
            <div className="py-12 text-center text-[#8B735C] text-sm">
              <Trophy size={28} className="mx-auto mb-2 opacity-20" />
              Belum ada riwayat rekomendasi. Coba hitung rekomendasi dulu yuk!
            </div>
          ) : (
            <div className="divide-y divide-[#F4ECE4]">
              {recommendations.map((rec) => {
                const topCafe = rec.result?.[0];
                return (
                  <div
                    key={rec.id}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-[#FCFAF8] transition"
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#F0E8DF]">
                      {(topCafe as any)?.image ? (
                        <img
                          src={(topCafe as any).image}
                          alt={topCafe?.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Coffee size={20} className="text-[#C8A27C]" />
                        </div>
                      )}
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-xs font-black shrink-0 ${METHOD_BADGE[rec.method]}`}>
                      {rec.method}
                    </span>

                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#3E2C23] text-sm truncate">
                        {topCafe ? topCafe.name : "—"}
                      </p>
                      <p className="text-xs text-[#8B735C]">
                        Skor: {rec.totalScore?.toFixed(3) ?? "—"} •{" "}
                        {new Date(rec.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDeleteHistory(rec.id)}
                      className="w-9 h-9 rounded-xl bg-[#FFF1F1] text-red-500 flex items-center justify-center hover:bg-[#FFE3E3] transition shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ⬇️ RIWAYAT AKTIVITAS */}
        <div className="bg-white border border-[#E8DED5] rounded-[28px] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#F0E8DF] bg-gradient-to-r from-[#FAF8F5] to-white flex items-center gap-2">
            <Activity size={18} className="text-[#8B5E3C]" />
            <h2 className="font-bold text-[#3E2C23]">Riwayat Aktivitas</h2>
          </div>

          {isLogsLoading ? (
            <div className="py-12 flex justify-center">
              <Loader2 size={24} className="animate-spin text-[#C8A27C]" />
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-[#8B735C] text-sm">
              <Activity size={28} className="mx-auto mb-2 opacity-20" />
              Belum ada aktivitas tercatat.
            </div>
          ) : (
            <div className="divide-y divide-[#F4ECE4]">
              {logs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 px-6 py-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      ACTION_COLOR[log.action] || "bg-[#F8F4EF] text-[#8B5E3C]"
                    }`}
                  >
                    <Activity size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#3E2C23]">{log.description}</p>
                    <p className="text-xs text-[#8B735C] mt-0.5">{formatRelativeTime(log.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MODAL EDIT PROFIL (sama seperti sebelumnya) */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-[28px] shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#F0E8DF]">
              <h2 className="font-black text-[#3E2C23] text-xl">Edit Profil</h2>
              <button
                onClick={() => setIsEditOpen(false)}
                className="w-9 h-9 rounded-xl bg-[#F8F4EF] flex items-center justify-center hover:bg-[#EDE2D5] transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#6F4E37] uppercase tracking-wider">Nama</label>
                <div className="relative">
                  <UserIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B735C]" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E8DED5] bg-[#FAF8F5] text-sm outline-none focus:ring-2 focus:ring-[#C8A27C]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#6F4E37] uppercase tracking-wider">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B735C]" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E8DED5] bg-[#FAF8F5] text-sm outline-none focus:ring-2 focus:ring-[#C8A27C]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#6F4E37] uppercase tracking-wider">No HP</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B735C]" />
                  <input
                    type="tel"
                    placeholder="08xxxxxxxxxx"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E8DED5] bg-[#FAF8F5] text-sm outline-none focus:ring-2 focus:ring-[#C8A27C]"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-xl">⚠ {formError}</p>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="flex-1 py-3 rounded-2xl border border-[#E8DED5] text-[#6F4E37] font-semibold hover:bg-[#F8F4EF] transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#8B5E3C] to-[#C8A27C] text-white font-semibold shadow-lg hover:scale-[1.02] transition disabled:opacity-50"
                >
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : null}
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;