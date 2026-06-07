import type { ActivityData } from '@/models/emission';
import type {
  CalculationResult,
  CalculationRunRequest,
  CategoryResult,
  ScopeResult,
  SourceResult,
} from '@/models/calculation';
import type { EmissionFactor } from '@/models/factor';
import type { EmissionSource } from '@/models/emission';
import { convertUnit } from '@/utils/unitConverter';

const GWP = { CH4: 28, N2O: 265 };

export function calculateCO2e(
  activityValue: number,
  activityUnit: string,
  factor: EmissionFactor,
): { co2: number; ch4: number; n2o: number; co2e: number } {
  const converted = convertUnit({
    fromUnit: activityUnit,
    toUnit: factor.sourceUnit,
    value: activityValue,
  });
  const v = converted.value;
  const co2 = v * factor.co2Factor;
  const ch4 = v * factor.ch4Factor;
  const n2o = v * factor.n2oFactor;
  const co2e = co2 + ch4 * GWP.CH4 + n2o * GWP.N2O;
  return { co2, ch4, n2o, co2e };
}

export function matchFactor(source: EmissionSource, factors: EmissionFactor[]): EmissionFactor | null {
  return (
    factors.find((f) => f.scope === source.scope && f.category === source.category) ||
    factors.find((f) => f.scope === source.scope) ||
    null
  );
}

export function calculateEmissions(
  request: CalculationRunRequest,
  sources: EmissionSource[],
  activities: ActivityData[],
  factors: EmissionFactor[],
): CalculationResult {
  const filteredSources = request.sourceIds?.length
    ? sources.filter((s) => request.sourceIds!.includes(s.id))
    : sources;

  const sourceResults: SourceResult[] = [];
  const scopeMap: Record<string, { co2: number; ch4: number; n2o: number; co2e: number }> = {
    SCOPE1: { co2: 0, ch4: 0, n2o: 0, co2e: 0 },
    SCOPE2: { co2: 0, ch4: 0, n2o: 0, co2e: 0 },
    SCOPE3: { co2: 0, ch4: 0, n2o: 0, co2e: 0 },
  };
  const categoryMap: Record<string, { scope: string; co2e: number; count: number }> = {};

  for (const source of filteredSources) {
    const factor = matchFactor(source, factors);
    if (!factor) continue;
    const srcActivities = activities.filter(
      (a) => a.sourceId === source.id && a.period === request.period,
    );
    for (const act of srcActivities) {
      const calc = calculateCO2e(act.value, act.unit, factor);
      sourceResults.push({
        sourceId: source.id,
        sourceName: source.name,
        scope: source.scope,
        category: source.category,
        activityValue: act.value,
        activityUnit: act.unit,
        emissionFactor: factor.co2Factor,
        co2e: calc.co2e,
      });
      scopeMap[source.scope].co2 += calc.co2;
      scopeMap[source.scope].ch4 += calc.ch4;
      scopeMap[source.scope].n2o += calc.n2o;
      scopeMap[source.scope].co2e += calc.co2e;

      const catKey = `${source.scope}:${source.category}`;
      if (!categoryMap[catKey]) {
        categoryMap[catKey] = { scope: source.scope, co2e: 0, count: 0 };
      }
      categoryMap[catKey].co2e += calc.co2e;
      categoryMap[catKey].count += 1;
    }
  }

  const totalCo2e = scopeMap.SCOPE1.co2e + scopeMap.SCOPE2.co2e + scopeMap.SCOPE3.co2e;

  const scopeBreakdown: ScopeResult[] = (['SCOPE1', 'SCOPE2', 'SCOPE3'] as const).map((s) => ({
    scope: s,
    co2e: scopeMap[s].co2e,
    co2: scopeMap[s].co2,
    ch4: scopeMap[s].ch4,
    n2o: scopeMap[s].n2o,
    percentage: totalCo2e > 0 ? (scopeMap[s].co2e / totalCo2e) * 100 : 0,
  }));

  const categoryBreakdown: CategoryResult[] = Object.entries(categoryMap).map(
    ([key, val]) => ({
      category: key.split(':')[1],
      scope: val.scope as 'SCOPE1' | 'SCOPE2' | 'SCOPE3',
      co2e: val.co2e,
      percentage: totalCo2e > 0 ? (val.co2e / totalCo2e) * 100 : 0,
      sourceCount: val.count,
    }),
  );

  return {
    id: `result-${Date.now()}`,
    taskId: `task-${Date.now()}`,
    taskName: request.name,
    dimension: request.dimension,
    dimensionValue: request.dimensionValue,
    period: request.period,
    totalCo2e,
    scopeBreakdown,
    categoryBreakdown,
    sourceBreakdown: sourceResults,
    trend: [
      { period: '2025-Q2', value: 17430.2 },
      { period: '2025-Q3', value: 16890.5 },
      { period: '2025-Q4', value: 19510.8 },
      { period: '2026-Q1', value: totalCo2e },
    ],
    uncertainty: {
      low: totalCo2e * 0.88,
      mid: totalCo2e,
      high: totalCo2e * 1.12,
      confidenceLevel: '95%',
      method: 'placeholder',
    },
    generatedAt: new Date().toISOString(),
  };
}
