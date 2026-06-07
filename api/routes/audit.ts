import { Router } from 'express';
import { mockApprovals, mockAuditLogs, mockGeneratedReports, mockReportTemplates } from '../data/mockData';

const router = Router();

router.get('/logs', (_req, res) => {
  res.json(mockAuditLogs);
});

router.get('/approvals', (_req, res) => {
  res.json(mockApprovals);
});

router.post('/approve', (req, res) => {
  const { id, approver, comments } = req.body;
  const idx = mockApprovals.findIndex((a) => a.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  mockApprovals[idx] = {
    ...mockApprovals[idx],
    status: 'approved',
    approver,
    approvedAt: new Date().toISOString(),
    comments,
  };
  res.json(mockApprovals[idx]);
});

router.get('/templates', (_req, res) => {
  res.json(mockReportTemplates);
});

router.get('/reports', (_req, res) => {
  res.json(mockGeneratedReports);
});

router.post('/generate', (req, res) => {
  const { templateId, title, period, organization, calculationTaskId } = req.body;
  const template = mockReportTemplates.find((t) => t.id === templateId);
  if (!template) return res.status(404).json({ error: 'Template not found' });
  const report = {
    id: `report-${Date.now()}`,
    templateId,
    templateName: template.name,
    title,
    period,
    organization,
    calculationTaskId,
    status: 'draft' as const,
    createdAt: new Date().toISOString(),
    sections: template.sections,
  };
  mockGeneratedReports.push(report);
  res.status(201).json(report);
});

export default router;
