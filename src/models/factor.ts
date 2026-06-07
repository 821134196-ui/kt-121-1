export interface EmissionFactor {
  id: string;
  name: string;
  version: string;
  source: 'IPCC' | '国家发改委' | '省级指南' | '行业标准' | '自定义';
  scope: 'SCOPE1' | 'SCOPE2' | 'SCOPE3';
  category: string;
  co2Factor: number;
  ch4Factor: number;
  n2oFactor: number;
  sourceUnit: string;
  targetUnit: string;
  gwpVersion: string;
  description?: string;
  publishedAt?: string;
}

export interface FactorVersion {
  version: string;
  publishedAt: string;
  status: 'active' | 'deprecated' | 'draft';
  description?: string;
  sourceCount: number;
}

export interface UnitCategory {
  key: string;
  label: string;
  units: UnitDefinition[];
}

export interface UnitDefinition {
  key: string;
  label: string;
  symbol: string;
  toBase: number;
}

export interface UnitConversionRequest {
  fromUnit: string;
  toUnit: string;
  value: number;
  category?: string;
}

export interface UnitConversionResult {
  value: number;
  fromUnit: string;
  toUnit: string;
  factor: number;
}
