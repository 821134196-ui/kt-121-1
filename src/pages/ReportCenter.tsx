import { useState } from 'react';
import { useAppStore } from '@/store/auditStore';
import { useCalculationStore } from '@/store/calculationStore';
import { StatusBadge } from '@/components/ui/Tags';
import { TargetGauge } from '@/components/charts/CarbonCharts';
import {
  FileText,
  Plus,
  Eye,
  Download,
  CheckCircle,
  Target,
  TrendingDown,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { calculateEmissions } from '@/engine/calculator';
import { useEmissionStore } from '@/store/emissionStore';
import { useFactorStore } from '@/store/factorStore';

export default function ReportCenter() {
  const { templates, reports, addReport, finalizeReport } = useAppStore();
  const { targets } = useCalculationStore();
  const { sources, activities } = useEmissionStore();
  const { factors } = useFactorStore();
  const [selectedReport, setSelectedReport] = useState(reports[0]?.id || null);
  const [activeTab, setActiveTab] = useState<'templates' | 'reports' | 'targets'>('reports');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newReport, setNewReport] = useState({
    templateId: templates[0]?.id || '',
    title: '',
    period: '2026-Q1',
    organization: '示例科技有限公司',
  });

  const activeReport = reports.find((r) => r.id === selectedReport);

  const baselineResult = calculateEmissions(
    {
      name: '基线',
      dimension: 'organization',
      dimensionValue: '全公司',
      factorVersion: 'CN-2024',
      period: '2026-Q1',
    },
    sources,
    activities,
    factors,
  );

  const handleCreate = () => {
    if (!newReport.title || !newReport.templateId) return;
    addReport({
      ...newReport,
      calculationTaskId: 'task-001',
      templateName: templates.find((t) => t.id === newReport.templateId)?.name || '',
      status: 'draft',
      sections: templates.find((t) => t.id === newReport.templateId)?.sections || [],
    });
    setShowCreateModal(false);
    setNewReport({
      templateId: templates[0]?.id || '',
      title: '',
      period: '2026-Q1',
      organization: '示例科技有限公司',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif-display text-4xl font-semibold text-ink-900 tracking-tight">
            报告中心
          </h1>
          <p className="text-ink-700 mt-2">
            GHG Protocol 风格报表、可视化图表、减排目标跟踪
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4" /> 生成报告
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-cream-200">
        {[
          { key: 'reports', label: '已生成报告', icon: FileText },
          { key: 'templates', label: '报告模板', icon: BookOpen },
          { key: 'targets', label: '减排目标', icon: Target },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key as typeof activeTab)}
              className={`px-4 py-3 flex items-center gap-2 text-sm font-medium border-b-2 transition-colors ${
                active
                  ? 'border-forest-700 text-forest-700'
                  : 'border-transparent text-ink-700 hover:text-ink-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'reports' && (
        <div className="grid grid-cols-[320px_1fr] gap-5">
          <div className="card h-fit max-h-[calc(100vh-220px)] overflow-y-auto sticky top-24">
            <div className="px-4 py-3 border-b border-cream-200">
              <p className="text-xs font-medium text-ink-700 uppercase tracking-wider mb-1">
                报告列表
              </p>
            </div>
            <div className="divide-y divide-cream-100">
              {reports.map((r) => {
                const active = r.id === selectedReport;
                return (
                  <button
                    key={r.id}
                    onClick={() => setSelectedReport(r.id)}
                    className={`w-full p-4 text-left transition-colors ${
                      active ? 'bg-forest-50' : 'hover:bg-cream-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-md flex items-center justify-center flex-shrink-0 ${
                          active ? 'bg-forest-700 text-white' : 'bg-cream-100 text-ink-700'
                        }`}
                      >
                        <FileText className="w-4.5 h-4.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm text-ink-900 truncate">{r.title}</p>
                        <p className="text-xs text-ink-700 mt-0.5">
                          {r.period} · {r.templateName}
                        </p>
                        <div className="mt-2">
                          <StatusBadge status={r.status} />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {activeReport ? (
            <div className="space-y-4">
              <div className="card p-4 flex items-center justify-between">
                <div>
                  <h2 className="font-serif-display text-2xl font-semibold text-ink-900">
                    {activeReport.title}
                  </h2>
                  <p className="text-sm text-ink-700 mt-1">
                    {activeReport.organization} · {activeReport.period} ·{' '}
                    {activeReport.templateName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="btn-secondary">
                    <Eye className="w-4 h-4" /> 预览
                  </button>
                  <button className="btn-secondary">
                    <Download className="w-4 h-4" /> 导出
                  </button>
                  {activeReport.status !== 'finalized' && (
                    <button
                      className="btn-primary"
                      onClick={() => finalizeReport(activeReport.id)}
                    >
                      <CheckCircle className="w-4 h-4" /> 标记终稿
                    </button>
                  )}
                </div>
              </div>

              <div className="card p-8 bg-gradient-to-br from-white to-cream-50">
                <div
                  className="mx-auto max-w-[720px] bg-white shadow-card rounded-sm p-12 border border-cream-200"
                  style={{ minHeight: 900 }}
                >
                  <div className="text-center border-b border-cream-200 pb-8 mb-8">
                    <p className="text-xs text-ink-700 uppercase tracking-[0.2em] mb-3">
                      Greenhouse Gas Inventory Report
                    </p>
                    <h1 className="font-serif-display text-4xl font-semibold text-ink-900">
                      {activeReport.title}
                    </h1>
                    <p className="text-ink-700 mt-4">{activeReport.organization}</p>
                    <p className="text-sm text-ink-700 mt-1">Reporting Period: {activeReport.period}</p>
                  </div>

                  <div className="space-y-8">
                    {activeReport.sections.map((section, idx) => (
                      <div key={section.id}>
                        <h2 className="font-serif-display text-xl font-semibold text-forest-800 flex items-center gap-3 mb-4">
                          <span className="font-mono text-sm text-ink-700 w-6">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {section.title}
                          {section.required && (
                            <span className="badge bg-forest-100 text-forest-700 text-[10px]">
                              必填
                            </span>
                          )}
                        </h2>
                        {section.id === 's6' || section.id === 'i4' ? (
                          <div className="rounded-lg border border-cream-200 overflow-hidden">
                            <table className="w-full text-sm">
                              <thead className="bg-cream-50">
                                <tr>
                                  <th className="text-left px-4 py-2 font-medium">范围</th>
                                  <th className="text-right px-4 py-2 font-medium">CO₂e (t)</th>
                                  <th className="text-right px-4 py-2 font-medium">占比</th>
                                </tr>
                              </thead>
                              <tbody>
                                {baselineResult.scopeBreakdown.map((s) => (
                                  <tr key={s.scope} className="border-t border-cream-100">
                                    <td className="px-4 py-2">
                                      {s.scope === 'SCOPE1'
                                        ? '范围 1'
                                        : s.scope === 'SCOPE2'
                                          ? '范围 2'
                                          : '范围 3'}
                                    </td>
                                    <td className="text-right px-4 py-2 font-mono">
                                      {(s.co2e / 1000).toFixed(2)}
                                    </td>
                                    <td className="text-right px-4 py-2 font-mono">
                                      {s.percentage.toFixed(1)}%
                                    </td>
                                  </tr>
                                ))}
                                <tr className="border-t border-cream-200 bg-cream-50 font-semibold">
                                  <td className="px-4 py-2">合计</td>
                                  <td className="text-right px-4 py-2 font-mono">
                                    {(baselineResult.totalCo2e / 1000).toFixed(2)}
                                  </td>
                                  <td className="text-right px-4 py-2 font-mono">100.0%</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="rounded-lg bg-cream-50 border border-dashed border-cream-200 p-6 text-center text-ink-700 text-sm">
                            <p>章节内容占位 - 从核算结果自动填充</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="mt-12 pt-8 border-t border-cream-200 text-xs text-ink-700 text-center">
                    <p>Generated by Carbon Ledger · GHG Protocol Corporate Standard</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-16 text-center">
              <FileText className="w-12 h-12 text-ink-700/40 mx-auto mb-4" />
              <p className="text-ink-700">请选择一个报告查看详情</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'templates' && (
        <div className="grid grid-cols-2 gap-5">
          {templates.map((t) => (
            <div key={t.id} className="card p-6 hover:shadow-card transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="badge bg-forest-100 text-forest-700 mb-3">{t.standard}</span>
                  <h3 className="font-serif-display text-xl font-semibold text-ink-900">
                    {t.name}
                  </h3>
                  <p className="text-sm text-ink-700 mt-1">
                    v{t.version} · {t.language === 'zh-CN' ? '中文' : 'English'}
                  </p>
                </div>
                <BookOpen className="w-6 h-6 text-forest-600" />
              </div>
              <div className="space-y-1.5 mb-5 pt-4 border-t border-cream-200">
                {t.sections.slice(0, 6).map((s) => (
                  <div key={s.id} className="flex items-center gap-2 text-sm">
                    <ChevronRight className="w-3 h-3 text-ink-700/50" />
                    <span className="text-ink-800">{s.title}</span>
                    {s.required && (
                      <span className="badge bg-amber-100 text-amber-700 text-[9px]">必填</span>
                    )}
                  </div>
                ))}
                {t.sections.length > 6 && (
                  <p className="text-xs text-ink-700 pl-5">+{t.sections.length - 6} 更多章节</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button className="btn-secondary flex-1">查看章节</button>
                <button className="btn-primary flex-1">使用此模板</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'targets' && (
        <div className="grid grid-cols-3 gap-5">
          {targets.map((t) => {
            const currentEmission = (baselineResult.totalCo2e / 1000) * 4;
            const reductionFromBase = t.baseEmission - currentEmission;
            const progress = t.targetReductionPercent > 0 ? (reductionFromBase / ((t.targetReductionPercent / 100) * t.baseEmission)) * 100 : 50;
            return (
              <div key={t.id} className="card">
                <div className="card-header">
                  <h3 className="font-serif-display text-lg font-semibold text-ink-900">
                    {t.name}
                  </h3>
                  <StatusBadge status={t.status} />
                </div>
                <div className="card-body">
                  <TargetGauge
                    value={Math.min(100, Math.max(0, progress))}
                    max={100}
                    label={t.targetYear + ' 目标进度'}
                  />
                  <div className="space-y-2 pt-4 mt-2 border-t border-cream-200">
                    <div className="flex justify-between text-sm">
                      <span className="text-ink-700">基期</span>
                      <span className="font-medium">{t.baseYear}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-ink-700">基期排放</span>
                      <span className="font-mono font-medium">
                        {t.baseEmission.toLocaleString()} t
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-ink-700">目标</span>
                      <span className="font-mono font-medium">
                        -{t.targetReductionPercent}% · {t.targetEmission.toLocaleString()} t
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-ink-700">年化估算</span>
                      <span className="font-mono font-medium text-forest-700">
                        {currentEmission.toFixed(0)} t
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-5 pt-4 border-t border-cream-200">
                    <TrendingDown className="w-4 h-4 text-forest-600" />
                    <span className="text-sm text-ink-800">
                      覆盖范围：
                      {t.scope === 'all'
                        ? '范围 1 / 2 / 3'
                        : t.scope === 'SCOPE1'
                          ? '范围 1 & 2'
                          : '范围 3'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-ink-900/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg shadow-card">
            <div className="px-6 py-5 border-b border-cream-200">
              <h3 className="font-serif-display text-2xl font-semibold text-ink-900">
                生成新报告
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label-text">报告标题</label>
                <input
                  className="input-field"
                  value={newReport.title}
                  onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                  placeholder="如：2026年Q1温室气体排放报告"
                />
              </div>
              <div>
                <label className="label-text">报告模板</label>
                <select
                  className="input-field"
                  value={newReport.templateId}
                  onChange={(e) => setNewReport({ ...newReport, templateId: e.target.value })}
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">报告期间</label>
                  <select
                    className="input-field"
                    value={newReport.period}
                    onChange={(e) => setNewReport({ ...newReport, period: e.target.value })}
                  >
                    <option>2026-Q1</option>
                    <option>2025 全年</option>
                    <option>2025-Q4</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">组织</label>
                  <input
                    className="input-field"
                    value={newReport.organization}
                    onChange={(e) => setNewReport({ ...newReport, organization: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-cream-200 flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => setShowCreateModal(false)}>
                取消
              </button>
              <button className="btn-primary" onClick={handleCreate}>
                生成
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
