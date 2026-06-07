export type Scope = 'SCOPE1' | 'SCOPE2' | 'SCOPE3';

export const ScopeMeta: Record<Scope, { label: string; color: string; description: string }> = {
  SCOPE1: {
    label: '范围 1',
    color: '#1B7A5B',
    description: '直接排放：企业拥有或控制的排放源',
  },
  SCOPE2: {
    label: '范围 2',
    color: '#2A9D8F',
    description: '间接能源排放：外购电力、蒸汽、热力',
  },
  SCOPE3: {
    label: '范围 3',
    color: '#E9C46A',
    description: '其他间接排放：上下游价值链',
  },
};

export const Scope1Categories = [
  { key: 'stationary', label: '固定燃烧', examples: ['锅炉燃烧', '加热器', '熔炉'] },
  { key: 'mobile', label: '移动燃烧', examples: ['公司车辆', '物流车队'] },
  { key: 'process', label: '工艺排放', examples: ['水泥生产', '化工合成'] },
  { key: 'fugitive', label: '逸散排放', examples: ['制冷剂泄漏', '气体管道'] },
];

export const Scope2Categories = [
  { key: 'electricity', label: '外购电力' },
  { key: 'steam', label: '外购蒸汽' },
  { key: 'heat', label: '外购热力' },
  { key: 'cooling', label: '外购制冷' },
];

export const Scope3Categories = [
  { key: 'purchased_goods', label: '外购商品与服务' },
  { key: 'capital_goods', label: '资本品' },
  { key: 'fuel_related', label: '燃料相关活动（范围1/2外）' },
  { key: 'transport_upstream', label: '上游运输与配送' },
  { key: 'waste', label: '运营产生的废弃物' },
  { key: 'business_travel', label: '商务差旅' },
  { key: 'employee_commute', label: '员工通勤' },
  { key: 'transport_downstream', label: '下游运输与配送' },
  { key: 'processing', label: '售出产品的加工' },
  { key: 'use', label: '售出产品的使用' },
  { key: 'end_of_life', label: '售出产品的废弃处理' },
  { key: 'franchise', label: '特许经营' },
  { key: 'investment', label: '投资' },
  { key: 'leased_assets_upstream', label: '租赁资产（上游）' },
  { key: 'leased_assets_downstream', label: '租赁资产（下游）' },
];

export interface EmissionSource {
  id: string;
  name: string;
  scope: Scope;
  category: string;
  subcategory?: string;
  organization: string;
  facility?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityData {
  id: string;
  sourceId: string;
  sourceName?: string;
  period: string;
  date: string;
  value: number;
  unit: string;
  description?: string;
  enteredBy: string;
  enteredAt: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
}

export interface EmissionSourceWithActivities extends EmissionSource {
  activities: ActivityData[];
}
