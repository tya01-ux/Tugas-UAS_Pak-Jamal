import { create } from "zustand";

export interface UserCriteriaWeight {
  id: number;
  userId: number;
  tenantId: number;
  criteriaId: number;
  weight: number;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  tenant?: {
    id: number;
    name: string;
  };
  criteria: {
    id: number;
    code: string;
    name: string;
    type: "COST" | "BENEFIT";
    weight: number;
    tenantId: number;
  };
}

export interface WeightItemInput {
  criteriaId: number;
  weight: number;
}

export interface BulkSetWeightsInput {
  userId: number;
  tenantId: number;
  weights: WeightItemInput[];
}

export interface UserCriteriaWeightInput {
  userId: number;
  tenantId: number;
  criteriaId: number;
  weight: number;
}

interface UserCriteriaWeightState {
  weights: UserCriteriaWeight[];
  isLoading: boolean;
  error: string | null;

  // Ambil semua bobot milik 1 user untuk 1 tenant (load form preferensi)
  fetchWeights: (userId: number, tenantId: number) => Promise<void>;
  // Ambil semua bobot (admin, support filter query)
  fetchAllWeights: (filters?: { userId?: number; tenantId?: number }) => Promise<void>;
  // Bulk set/upsert — dipakai dari form "Atur Preferensi Bobot"
  setWeights: (data: BulkSetWeightsInput) => Promise<boolean>;
  createWeight: (data: UserCriteriaWeightInput) => Promise<boolean>;
  updateWeight: (id: number, weight: number) => Promise<boolean>;
  deleteWeight: (id: number) => Promise<boolean>;
  // Reset preferensi user ke default (hapus semua weight custom utk tenant ini)
  resetWeights: (userId: number, tenantId: number) => Promise<boolean>;
  clearError: () => void;

  // Helpers
  getWeightByCriteria: (criteriaId: number) => UserCriteriaWeight | undefined;
  getTotalWeight: () => number;
}

const API_URL = "http://localhost:3000/user-criteria-weights";

export const useUserCriteriaWeightStore = create<UserCriteriaWeightState>((set, get) => ({
  weights: [],
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  fetchWeights: async (userId, tenantId) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/user/${userId}/tenant/${tenantId}`);
      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set({ weights: result.data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || "Failed fetch user criteria weights", isLoading: false });
    }
  },

  fetchAllWeights: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (filters?.userId) params.append("userId", String(filters.userId));
      if (filters?.tenantId) params.append("tenantId", String(filters.tenantId));

      const query = params.toString();
      const res = await fetch(query ? `${API_URL}?${query}` : API_URL);
      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set({ weights: result.data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || "Failed fetch all criteria weights", isLoading: false });
    }
  },

  setWeights: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set({ weights: result.data, isLoading: false });
      return true;
    } catch (err: any) {
      set({ error: err.message || "Failed save criteria weights", isLoading: false });
      return false;
    }
  },

  createWeight: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set((state) => ({
        weights: [...state.weights, result.data],
        isLoading: false,
      }));
      return true;
    } catch (err: any) {
      set({ error: err.message || "Failed create criteria weight", isLoading: false });
      return false;
    }
  },

  updateWeight: async (id, weight) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weight }),
      });
      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set((state) => ({
        weights: state.weights.map((w) =>
          w.id === id ? { ...w, weight: result.data.weight } : w
        ),
        isLoading: false,
      }));
      return true;
    } catch (err: any) {
      set({ error: err.message || "Failed update criteria weight", isLoading: false });
      return false;
    }
  },

  deleteWeight: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set((state) => ({
        weights: state.weights.filter((w) => w.id !== id),
        isLoading: false,
      }));
      return true;
    } catch (err: any) {
      set({ error: err.message || "Failed delete criteria weight", isLoading: false });
      return false;
    }
  },

  resetWeights: async (userId, tenantId) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(
        `${API_URL}/user/${userId}/tenant/${tenantId}/reset`,
        { method: "DELETE" }
      );
      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      set({ weights: [], isLoading: false });
      return true;
    } catch (err: any) {
      set({ error: err.message || "Failed reset criteria weights", isLoading: false });
      return false;
    }
  },

  // Helpers
  getWeightByCriteria: (criteriaId) =>
    get().weights.find((w) => w.criteriaId === criteriaId),

  getTotalWeight: () =>
    get().weights.reduce((sum, w) => sum + w.weight, 0),
}));