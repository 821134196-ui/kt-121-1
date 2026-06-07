import { create } from 'zustand';
import type {
  CalculationResult,
  CalculationRunRequest,
  CalculationTask,
} from '@/models/calculation';
import type { ReductionTarget } from '@/models/report';
import { calculateEmissions } from '@/engine/calculator';
import { mockCalculationTasks, mockReductionTargets } from '@/data/mockData';
import { useEmissionStore } from './emissionStore';
import { useFactorStore } from './factorStore';

interface CalculationState {
  tasks: CalculationTask[];
  results: CalculationResult[];
  targets: ReductionTarget[];
  activeResultId: string | null;
  runCalculation: (req: CalculationRunRequest) => CalculationResult;
  getResultById: (id: string) => CalculationResult | undefined;
  setActiveResultId: (id: string | null) => void;
}

export const useCalculationStore = create<CalculationState>((set, get) => ({
  tasks: [...mockCalculationTasks],
  results: [],
  targets: [...mockReductionTargets],
  activeResultId: null,

  runCalculation: (req) => {
    const { sources, activities } = useEmissionStore.getState();
    const { factors } = useFactorStore.getState();
    const result = calculateEmissions(req, sources, activities, factors);
    set((s) => ({
      results: [...s.results, result],
      tasks: [
        ...s.tasks,
        {
          id: `task-${Date.now()}`,
          name: req.name,
          dimension: req.dimension,
          dimensionValue: req.dimensionValue,
          factorVersion: req.factorVersion,
          period: req.period,
          status: 'completed',
          createdBy: '当前用户',
          createdAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
        },
      ],
      activeResultId: result.id,
    }));
    return result;
  },

  getResultById: (id) => get().results.find((r) => r.id === id),
  setActiveResultId: (id) => set({ activeResultId: id }),
}));
