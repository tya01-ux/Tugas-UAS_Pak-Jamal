import { create } from "zustand";

export interface Cafe {
  id: number;
  name: string;
  image: string | null;
  lokasi: string | null;
  address: string;
}

export interface FavoriteItem {
  id: number;
  userId: number;
  cafeId: number;
  cafe: Cafe;
  createdAt: string;
}

interface FavoriteState {
  favorites: FavoriteItem[];
  isLoading: boolean;
  error: string | null;

  fetchFavorites: (userId: number) => Promise<void>;
  addFavorite: (userId: number, cafeId: number) => Promise<boolean>;
  removeFavorite: (userId: number, cafeId: number) => Promise<boolean>;
  isFavorite: (cafeId: number) => boolean;
  clearError: () => void;
}

const API_URL = "http://localhost:3000/favorites";

export const useFavoriteStore = create<FavoriteState>((set, get) => ({
  favorites: [],
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  fetchFavorites: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_URL}?userId=${userId}`);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      set({ favorites: result, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || "Gagal mengambil favorit", isLoading: false });
    }
  },

  addFavorite: async (userId, cafeId) => {
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, cafeId }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      set((state) => ({ favorites: [result, ...state.favorites] }));
      return true;
    } catch (err: any) {
      set({ error: err.message || "Gagal menambah favorit" });
      return false;
    }
  },

  removeFavorite: async (userId, cafeId) => {
    try {
      const res = await fetch(API_URL, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, cafeId }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      set((state) => ({
        favorites: state.favorites.filter((f) => f.cafeId !== cafeId),
      }));
      return true;
    } catch (err: any) {
      set({ error: err.message || "Gagal menghapus favorit" });
      return false;
    }
  },

  isFavorite: (cafeId) => {
    return get().favorites.some((f) => f.cafeId === cafeId);
  },
}));