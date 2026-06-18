import { create } from 'zustand';
import axios from 'axios';

export interface Keyword {
  id: number;
  keyword: string;
  category: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface Hotspot {
  id: number;
  title: string;
  summary: string;
  content: string;
  source_url: string;
  source_platform: string;
  score: number;
  keyword_id: number | null;
  is_notified: number;
  is_fake: number;
  ai_analysis: string;
  created_at: string;
  keyword?: string;
}

export interface Notification {
  id: number;
  hotspot_id: number;
  channel: string;
  status: string;
  message: string;
  sent_at: string;
  created_at: string;
  title?: string;
  score?: number;
}

interface HotspotStore {
  keywords: Keyword[];
  hotspots: Hotspot[];
  notifications: Notification[];
  trending: Hotspot[];
  stats: {
    total: number;
    today: number;
    highScore: number;
    fake: number;
  };
  isLoading: boolean;
  error: string | null;

  fetchKeywords: () => Promise<void>;
  addKeyword: (keyword: string, category?: string) => Promise<void>;
  deleteKeyword: (id: number) => Promise<void>;

  fetchHotspots: (limit?: number, offset?: number) => Promise<void>;
  fetchTrending: (limit?: number) => Promise<void>;
  scanHotspots: (force?: boolean) => Promise<void>;
  deleteHotspot: (id: number) => Promise<void>;
  clearAllHotspots: () => Promise<void>;

  fetchNotifications: (limit?: number) => Promise<void>;
  testNotification: (channel: string) => Promise<void>;

  fetchStats: () => Promise<void>;
}

export const useHotspotStore = create<HotspotStore>((set, get) => ({
  keywords: [],
  hotspots: [],
  notifications: [],
  trending: [],
  stats: { total: 0, today: 0, highScore: 0, fake: 0 },
  isLoading: false,
  error: null,

  fetchKeywords: async () => {
    try {
      set({ isLoading: true, error: null });
      const response = await axios.get('/api/keywords');
      set({ keywords: response.data.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  addKeyword: async (keyword: string, category = 'general') => {
    try {
      set({ isLoading: true, error: null });
      await axios.post('/api/keywords', { keyword, category });
      await get().fetchKeywords();
    } catch (error: any) {
      set({ error: error.response?.data?.error || error.message, isLoading: false });
    }
  },

  deleteKeyword: async (id: number) => {
    try {
      set({ isLoading: true, error: null });
      await axios.delete(`/api/keywords/${id}`);
      await get().fetchKeywords();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchHotspots: async (limit = 50, offset = 0) => {
    try {
      set({ isLoading: true, error: null });
      const response = await axios.get(`/api/hotspots?limit=${limit}&offset=${offset}`);
      set({ hotspots: response.data.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchTrending: async (limit = 10) => {
    try {
      set({ isLoading: true, error: null });
      const response = await axios.get(`/api/hotspots/trending?limit=${limit}`);
      set({ trending: response.data.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  scanHotspots: async (force = false) => {
    try {
      set({ isLoading: true, error: null });
      await axios.post('/api/hotspots/scan', { force });
      await get().fetchHotspots();
      await get().fetchTrending();
      await get().fetchStats();
    } catch (error: any) {
      set({ error: error.response?.data?.error || error.message, isLoading: false });
    }
  },

  clearAllHotspots: async () => {
    try {
      set({ isLoading: true, error: null });
      await axios.delete('/api/hotspots/clear/all');
      await get().fetchHotspots();
      await get().fetchTrending();
      await get().fetchStats();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  deleteHotspot: async (id: number) => {
    try {
      set({ isLoading: true, error: null });
      await axios.delete(`/api/hotspots/${id}`);
      await get().fetchHotspots();
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchNotifications: async (limit = 50) => {
    try {
      set({ isLoading: true, error: null });
      const response = await axios.get(`/api/notifications?limit=${limit}`);
      set({ notifications: response.data.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  testNotification: async (channel: string) => {
    try {
      set({ isLoading: true, error: null });
      await axios.post('/api/notifications/test', { channel });
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchStats: async () => {
    try {
      const response = await axios.get('/api/hotspots/stats/overview');
      set({ stats: response.data.data });
    } catch (error: any) {
      console.error('获取统计信息失败:', error);
    }
  },
}));
