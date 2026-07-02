import { create } from "zustand";

// ============ INTERFACES ============

export interface RecommendationResultItem {
  cafeId: number;
  name: string;
  score: number;
}

export type RecommendationMethod = "SAW" | "WP" | "TOPSIS";

export interface Recommendation {
  id: number;
  userId: number;
  totalScore: number;
  method: RecommendationMethod;
  result: RecommendationResultItem[];
  createdAt: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface RecommendationInput {
  userId: number;
  method: RecommendationMethod;
  tenantId: number; // wajib sesuai backend yang sudah difix
}

// ============ STATE ============

interface RecommendationState {
  recommendations: Recommendation[];
  currentResult: RecommendationResultItem[];
  currentMethod: RecommendationMethod | null;
  currentRecommendationId: number | null; // id hasil yang baru disimpan
  isLoading: boolean;
  isCalculating: boolean;
  error: string | null;

  fetchRecommendations: () => Promise<void>;
  calculate: (data: RecommendationInput) => Promise<boolean>;
  deleteRecommendation: (id: number) => Promise<boolean>;
  clearResult: () => void;
  clearError: () => void;
}

// ============ STORE ============

const API_URL = "http://localhost:3000/recommendations";

export const useRecommendationStore = create<RecommendationState>((set, get) => ({
  recommendations: [],
  currentResult: [],
  currentMethod: null,
  currentRecommendationId: null,
  isLoading: false,
  isCalculating: false,
  error: null,

  clearError: () => set({ error: null }),

  clearResult: () =>
    set({
      currentResult: [],
      currentMethod: null,
      currentRecommendationId: null,
    }),

  fetchRecommendations: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(API_URL);
      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set({ recommendations: result, isLoading: false });
    } catch (err: any) {
      set({
        error: err.message || "Gagal mengambil riwayat rekomendasi",
        isLoading: false,
      });
    }
  },

  calculate: async (data) => {
    set({ isCalculating: true, error: null, currentResult: [], currentRecommendationId: null });
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set({
        currentResult: result.data,
        currentMethod: data.method,
        currentRecommendationId: result.recommendationId ?? null,
        isCalculating: false,
      });

      // Refresh riwayat otomatis setelah hitung
      await get().fetchRecommendations();

      return true;
    } catch (err: any) {
      set({
        error: err.message || "Gagal menghitung rekomendasi",
        isCalculating: false,
      });
      return false;
    }
  },

  deleteRecommendation: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set((state) => ({
        recommendations: state.recommendations.filter((r) => r.id !== id),
        isLoading: false,
      }));
      return true;
    } catch (err: any) {
      set({
        error: err.message || "Gagal menghapus riwayat rekomendasi",
        isLoading: false,
      });
      return false;
    }
  },
}));