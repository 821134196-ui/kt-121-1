import { create } from 'zustand';
import type { ActivityData, EmissionSource, EmissionSourceWithActivities, Scope } from '@/models/emission';
import { mockActivityData, mockEmissionSources } from '@/data/mockData';

interface EmissionState {
  sources: EmissionSource[];
  activities: ActivityData[];
  selectedScope: Scope | 'all';
  selectedSourceId: string | null;
  getSourcesByScope: (scope: Scope | 'all') => EmissionSource[];
  getActivitiesBySource: (sourceId: string) => ActivityData[];
  getSourcesWithActivities: () => EmissionSourceWithActivities[];
  addSource: (source: Omit<EmissionSource, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateSource: (id: string, patch: Partial<EmissionSource>) => void;
  deleteSource: (id: string) => void;
  addActivity: (act: Omit<ActivityData, 'id' | 'enteredAt'>) => void;
  updateActivity: (id: string, patch: Partial<ActivityData>) => void;
  deleteActivity: (id: string) => void;
  setSelectedScope: (s: Scope | 'all') => void;
  setSelectedSourceId: (id: string | null) => void;
}

export const useEmissionStore = create<EmissionState>((set, get) => ({
  sources: [...mockEmissionSources],
  activities: [...mockActivityData],
  selectedScope: 'all',
  selectedSourceId: null,

  getSourcesByScope: (scope) => {
    const all = get().sources;
    return scope === 'all' ? all : all.filter((s) => s.scope === scope);
  },

  getActivitiesBySource: (sourceId) => get().activities.filter((a) => a.sourceId === sourceId),

  getSourcesWithActivities: () => {
    const { sources, activities } = get();
    return sources.map((s) => ({
      ...s,
      activities: activities.filter((a) => a.sourceId === s.id),
    }));
  },

  addSource: (source) =>
    set((s) => ({
      sources: [
        ...s.sources,
        {
          ...source,
          id: `src-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    })),

  updateSource: (id, patch) =>
    set((s) => ({
      sources: s.sources.map((src) =>
        src.id === id ? { ...src, ...patch, updatedAt: new Date().toISOString() } : src,
      ),
    })),

  deleteSource: (id) =>
    set((s) => ({
      sources: s.sources.filter((src) => src.id !== id),
      activities: s.activities.filter((a) => a.sourceId !== id),
    })),

  addActivity: (act) =>
    set((s) => ({
      activities: [
        ...s.activities,
        { ...act, id: `act-${Date.now()}`, enteredAt: new Date().toISOString() },
      ],
    })),

  updateActivity: (id, patch) =>
    set((s) => ({
      activities: s.activities.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    })),

  deleteActivity: (id) => set((s) => ({ activities: s.activities.filter((a) => a.id !== id) })),

  setSelectedScope: (s) => set({ selectedScope: s }),
  setSelectedSourceId: (id) => set({ selectedSourceId: id }),
}));
