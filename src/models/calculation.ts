export type CalculationDimension = 'organization' | 'product' | 'project';

export interface CalculationTask {
  id: string;
  name: string;
  dimension: CalculationDimension;
  dimensionValue: string;
  factorVersion: string;
  period: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdBy: string;
  createdAt: string;
  completedAt?: string;
  notes?: string;
}

export interface ScopeResult {
  scope: 'SCOPE1' | 'SCOPE2' | 'SCOPE3';
  co2e: number;
  co2: number;
  ch4: number;
  n2o: number;
  percentage: number;
}

export interface CategoryResult {
  category: string;
  scope: 'SCOPE1' | 'SCOPE2' | 'SCOPE3';
  co2e: number;
  percentage: number;
  sourceCount: number;
}

export interface SourceResult {
  sourceId: string;
  sourceName: string;
  scope: 'SCOPE1' | 'SCOPE2' | 'SCOPE3';
  category: string;
  activityValue: number;
  activityUnit: string;
  emissionFactor: number;
  co2e: number;
}

export interface UncertaintyRange {
  low: number;
  mid: number;
  high: number;
  confidenceLevel: string;
  method: 'placeholder';
}

export interface CalculationResult {
  id: string;
  taskId: string;
  taskName: string;
  dimension: CalculationDimension;
  dimensionValue: string;
  period: string;
  totalCo2e: number;
  scopeBreakdown: ScopeResult[];
  categoryBreakdown: CategoryResult[];
  sourceBreakdown: SourceResult[];
  trend: { period: string; value: number }[];
  uncertainty: UncertaintyRange;
  generatedAt: string;
}

export interface CalculationRunRequest {
  name: string;
  dimension: CalculationDimension;
  dimensionValue: string;
  factorVersion: string;
  period: string;
  sourceIds?: string[];
}
