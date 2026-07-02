import { create } from "zustand";

export interface ActivityLog {
  id: number;
  userId: number;
  action: string;
  entityType: string;
  entityId: number | null;
  description: string;
  createdAt: string;
  user?: { id: number; name: string };
}

interface ActivityLogState {
  logs: ActivityLog[];
  isLoading: boolean;
  error: string | null;

  fetchLogs: (userId?: number, limit?: number) => Promise<void>;
}

const API_URL = "http://localhost:3000/activity-logs";

export const useActivityLogStore = create<ActivityLogState>((set) => ({
  logs: [],
  isLoading: false,
  error: null,

  fetchLogs: async (userId, limit = 20) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (userId) params.append("userId", String(userId));
      params.append("limit", String(limit));

      const res = await fetch(`${API_URL}?${params.toString()}`);
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      set({ logs: result, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || "Gagal mengambil riwayat aktivitas", isLoading: false });
    }
  },
}));