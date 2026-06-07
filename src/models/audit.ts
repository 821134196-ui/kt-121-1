export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'SUBMIT' | 'APPROVE' | 'REJECT' | 'EXPORT' | 'CALCULATE';

export type AuditEntityType =
  | 'EMISSION_SOURCE'
  | 'ACTIVITY_DATA'
  | 'EMISSION_FACTOR'
  | 'CALCULATION_TASK'
  | 'REPORT'
  | 'REDUCTION_TARGET'
  | 'USER';

export interface AuditLog {
  id: string;
  entityType: AuditEntityType;
  entityId: string;
  entityName?: string;
  action: AuditAction;
  operator: string;
  operatorRole: string;
  timestamp: string;
  ipAddress?: string;
  beforeData?: Record<string, unknown>;
  afterData?: Record<string, unknown>;
  remarks?: string;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ApprovalEntityType = 'ACTIVITY_DATA' | 'CALCULATION_RESULT' | 'REPORT';

export interface ApprovalRequest {
  id: string;
  entityType: ApprovalEntityType;
  entityId: string;
  entityName: string;
  submitter: string;
  submittedAt: string;
  status: ApprovalStatus;
  approver?: string;
  approvedAt?: string;
  comments?: string;
  history?: ApprovalHistoryEntry[];
}

export interface ApprovalHistoryEntry {
  approver: string;
  action: ApprovalStatus;
  timestamp: string;
  comments?: string;
}
