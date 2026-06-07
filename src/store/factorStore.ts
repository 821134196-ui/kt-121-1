import { create } from 'zustand';
import type { EmissionFactor, FactorVersion } from '@/models/factor';
import { mockFactorVersions, mockFactors } from '@/data/mockData';

interface FactorState {
  factors: EmissionFactor[];
  versions: FactorVersion[];
  activeVersion: string;
  getFactorsByScope: (scope: string) => EmissionFactor[];
  getFactorsByVersion: (v: string) => EmissionFactor[];
  setActiveVersion: (v: string) => void;
  addFactor: (f: Omit<EmissionFactor, 'id'>) => void;
  updateFactor: (id: string, patch: Partial<EmissionFactor>) => void;
  deleteFactor: (id: string) => void;
}

export const useFactorStore = create<FactorState>((set, get) => ({
  factors: [...mockFactors],
  versions: [...mockFactorVersions],
  activeVersion: 'CN-2024',

  getFactorsByScope: (scope) => get().factors.filter((f) => f.scope === scope),
  getFactorsByVersion: (v) => get().factors.filter((f) => f.version === v),

  setActiveVersion: (v) => set({ activeVersion: v }),

  addFactor: (f) =>
    set((s) => ({ factors: [...s.factors, { ...f, id: `f-${Date.now()}` }] })),

  updateFactor: (id, patch) =>
    set((s) => ({
      factors: s.factors.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    })),

  deleteFactor: (id) => set((s) => ({ factors: s.factors.filter((f) => f.id !== id) })),
}));
