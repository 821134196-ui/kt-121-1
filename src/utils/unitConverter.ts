import type { UnitCategory, UnitConversionRequest, UnitConversionResult } from '@/models/factor';

export const UnitCategories: UnitCategory[] = [
  {
    key: 'mass',
    label: '质量',
    units: [
      { key: 'g', label: '克', symbol: 'g', toBase: 0.001 },
      { key: 'kg', label: '千克', symbol: 'kg', toBase: 1 },
      { key: 't', label: '吨', symbol: 't', toBase: 1000 },
      { key: 'kt', label: '千吨', symbol: 'kt', toBase: 1000000 },
    ],
  },
  {
    key: 'volume_gas',
    label: '气体体积',
    units: [
      { key: 'm3', label: '立方米', symbol: 'm³', toBase: 1 },
      { key: 'Nm3', label: '标准立方米', symbol: 'Nm³', toBase: 1 },
      { key: 'L', label: '升', symbol: 'L', toBase: 0.001 },
    ],
  },
  {
    key: 'volume_liquid',
    label: '液体体积',
    units: [
      { key: 'L', label: '升', symbol: 'L', toBase: 1 },
      { key: 'm3_liquid', label: '立方米', symbol: 'm³', toBase: 1000 },
      { key: 'gal', label: '加仑', symbol: 'gal', toBase: 3.78541 },
      { key: 'bbl', label: '桶', symbol: 'bbl', toBase: 158.987 },
    ],
  },
  {
    key: 'energy',
    label: '能量',
    units: [
      { key: 'kWh', label: '千瓦时', symbol: 'kWh', toBase: 1 },
      { key: 'MWh', label: '兆瓦时', symbol: 'MWh', toBase: 1000 },
      { key: 'GWh', label: '吉瓦时', symbol: 'GWh', toBase: 1000000 },
      { key: 'MJ', label: '兆焦', symbol: 'MJ', toBase: 0.277778 },
      { key: 'GJ', label: '吉焦', symbol: 'GJ', toBase: 277.778 },
      { key: 'TJ', label: '太焦', symbol: 'TJ', toBase: 277778 },
    ],
  },
  {
    key: 'distance',
    label: '距离',
    units: [
      { key: 'km', label: '千米', symbol: 'km', toBase: 1 },
      { key: 'mile', label: '英里', symbol: 'mi', toBase: 1.60934 },
    ],
  },
  {
    key: 'emission',
    label: '排放',
    units: [
      { key: 'kgCO2e', label: '千克CO₂当量', symbol: 'kg CO₂e', toBase: 1 },
      { key: 'tCO2e', label: '吨CO₂当量', symbol: 't CO₂e', toBase: 1000 },
      { key: 'ktCO2e', label: '千吨CO₂当量', symbol: 'kt CO₂e', toBase: 1000000 },
    ],
  },
];

export function findUnit(unitKey: string) {
  for (const cat of UnitCategories) {
    const unit = cat.units.find((u) => u.key === unitKey);
    if (unit) return { category: cat, unit };
  }
  return null;
}

export function convertUnit(req: UnitConversionRequest): UnitConversionResult {
  const from = findUnit(req.fromUnit);
  const to = findUnit(req.toUnit);
  if (!from || !to) {
    return { value: req.value, fromUnit: req.fromUnit, toUnit: req.toUnit, factor: 1 };
  }
  if (from.category.key !== to.category.key && !req.category) {
    return { value: req.value, fromUnit: req.fromUnit, toUnit: req.toUnit, factor: 1 };
  }
  const factor = from.unit.toBase / to.unit.toBase;
  return {
    value: req.value * factor,
    fromUnit: req.fromUnit,
    toUnit: req.toUnit,
    factor,
  };
}
