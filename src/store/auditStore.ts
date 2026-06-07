import { create } from 'zustand';
import type { AuditLog, ApprovalRequest, ApprovalStatus } from '@/models/audit';
import type { GeneratedReport, ReportTemplate } from '@/models/report';
import {
  mockApprovals,
  mockAuditLogs,
  mockGeneratedReports,
  mockReportTemplates,
} from '@/data/mockData';

interface AppState {
  auditLogs: AuditLog[];
  approvals: ApprovalRequest[];
  templates: ReportTemplate[];
  reports: GeneratedReport[];
  addLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;
  approveRequest: (id: string, approver: string, comments?: string) => void;
  rejectRequest: (id: string, approver: string, comments?: string) => void;
  updateApprovalStatus: (id: string, status: ApprovalStatus, approver?: string, comments?: string) => void;
  addReport: (r: Omit<GeneratedReport, 'id' | 'createdAt'>) => void;
  finalizeReport: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  auditLogs: [...mockAuditLogs],
  approvals: [...mockApprovals],
  templates: [...mockReportTemplates],
  reports: [...mockGeneratedReports],

  addLog: (log) =>
    set((s) => ({
      auditLogs: [
        { ...log, id: `log-${Date.now()}`, timestamp: new Date().toISOString() },
        ...s.auditLogs,
      ],
    })),

  approveRequest: (id, approver, comments) =>
    set((s) => ({
      approvals: s.approvals.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'approved',
              approver,
              approvedAt: new Date().toISOString(),
              comments,
              history: [
                ...(a.history || []),
                { approver, action: 'approved', timestamp: new Date().toISOString(), comments },
              ],
            }
          : a,
      ),
    })),

  rejectRequest: (id, approver, comments) =>
    set((s) => ({
      approvals: s.approvals.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'rejected',
              approver,
              comments,
              history: [
                ...(a.history || []),
                { approver, action: 'rejected', timestamp: new Date().toISOString(), comments },
              ],
            }
          : a,
      ),
    })),

  updateApprovalStatus: (id, status, approver, comments) =>
    set((s) => ({
      approvals: s.approvals.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              approver: approver || a.approver,
              approvedAt: status === 'approved' ? new Date().toISOString() : a.approvedAt,
              comments,
            }
          : a,
      ),
    })),

  addReport: (r) =>
    set((s) => ({
      reports: [...s.reports, { ...r, id: `report-${Date.now()}`, createdAt: new Date().toISOString() }],
    })),

  finalizeReport: (id) =>
    set((s) => ({
      reports: s.reports.map((r) =>
        r.id === id ? { ...r, status: 'finalized', finalizedAt: new Date().toISOString() } : r,
      ),
    })),
}));
