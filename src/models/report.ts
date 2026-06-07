export interface ReportSection {
  id: string;
  title: string;
  order: number;
  required: boolean;
  content?: string;
  subsections?: ReportSection[];
}

export interface ReportTemplate {
  id: string;
  name: string;
  standard: 'GHG Protocol' | 'ISO 14064' | 'CDP' | '自定义';
  version: string;
  language: 'zh-CN' | 'en';
  sections: ReportSection[];
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedReport {
  id: string;
  templateId: string;
  templateName: string;
  title: string;
  period: string;
  organization: string;
  calculationTaskId: string;
  status: 'draft' | 'review' | 'finalized';
  createdAt: string;
  finalizedAt?: string;
  sections: ReportSection[];
}

export interface ReductionTarget {
  id: string;
  name: string;
  baseYear: string;
  targetYear: string;
  baseEmission: number;
  targetReductionPercent: number;
  targetEmission: number;
  scope: 'all' | 'SCOPE1' | 'SCOPE2' | 'SCOPE3';
  status: 'active' | 'achieved' | 'at_risk' | 'failed';
}

export interface ReductionProgress {
  year: string;
  actualEmission: number;
  targetEmission: number;
  reductionFromBase: number;
  reductionPercent: number;
  cumulativeReduction: number;
}
