import { useState } from 'react';
import { exportToPDF, exportToExcel } from '@/utils/exportHelper';
import { useCalculationStore } from '@/store/calculationStore';
import { useEmissionStore } from '@/store/emissionStore';
import { useFactorStore } from '@/store/factorStore';
import { useAppStore } from '@/store/auditStore';
import { calculateEmissions } from '@/engine/calculator';
import {
  FileText,
  Table,
  Download,
  FileBarChart,
  CheckCircle,
  FileDown,
  Globe,
} from 'lucide-react';
import type { CalculationResult } from '@/models/calculation';

export default function ExportCenter() {
  const { targets } = useCalculationStore();
  const { sources, activities } = useEmissionStore();
  const { factors } = useFactorStore();
  const { templates, reports } = useAppStore();

  const [config, setConfig] = useState({
    period: '2026-Q1',
    templateId: templates[0]?.id || '',
    format: 'pdf' as 'pdf' | 'excel',
    language: 'zh-CN' as 'zh-CN' | 'en',
    includeCharts: true,
    includeUncertainty: true,
    includeSourceDetails: true,
  });

  const [lastExported, setLastExported] = useState<{ time: string; format: string } | null>(null);

  const getResult = (): CalculationResult => {
    return calculateEmissions(
      {
        name: '导出核算',
        dimension: 'organization',
        dimensionValue: '全公司',
        factorVersion: 'CN-2024',
        period: config.period,
      },
      sources,
      activities,
      factors,
    );
  };

  const handleExport = () => {
    const result = getResult();
    if (config.format === 'pdf') {
      exportToPDF(result);
    } else {
      exportToExcel(result);
    }
    setLastExported({ time: new Date().toLocaleString('zh-CN'), format: config.format.toUpperCase() });
  };

  const activeTemplate = templates.find((t) => t.id === config.templateId);
  const latestReport = reports[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-4xl font-semibold text-ink-900 tracking-tight">
          数据导出
        </h1>
        <p className="text-ink-700 mt-2">导出 GHG Protocol 风格的 PDF / Excel 报告</p>
      </div>

      <div className="grid grid-cols-[400px_1fr] gap-5">
        <div className="space-y-5">
          <div className="card">
            <div className="card-header">
              <h2 className="font-serif-display text-xl font-semibold text-ink-900">
                导出配置
              </h2>
            </div>
            <div className="card-body space-y-4">
              <div>
                <label className="label-text">导出格式</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'pdf', label: 'PDF 报告', icon: FileText, desc: '可打印正式文档' },
                    { key: 'excel', label: 'Excel 数据', icon: Table, desc: '可编辑数据表' },
                  ].map((f) => {
                    const Icon = f.icon;
                    const active = config.format === f.key;
                    return (
                      <button
                        key={f.key}
                        onClick={() => setConfig({ ...config, format: f.key as typeof config.format })}
                        className={`p-3 rounded-lg border text-left transition-all ${
                          active
                            ? 'border-forest-500 bg-forest-50'
                            : 'border-cream-200 hover:border-forest-300'
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 mb-2 ${
                            active ? 'text-forest-700' : 'text-ink-700'
                          }`}
                        />
                        <p className="font-medium text-sm text-ink-900">{f.label}</p>
                        <p className="text-xs text-ink-700 mt-0.5">{f.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="label-text">报告模板</label>
                <select
                  className="input-field"
                  value={config.templateId}
                  onChange={(e) => setConfig({ ...config, templateId: e.target.value })}
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                {activeTemplate && (
                  <p className="text-xs text-ink-700 mt-1.5">
                    {activeTemplate.sections.length} 个章节 · {activeTemplate.standard}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text">核算期间</label>
                  <select
                    className="input-field"
                    value={config.period}
                    onChange={(e) => setConfig({ ...config, period: e.target.value })}
                  >
                    <option>2026-Q1</option>
                    <option>2025 全年</option>
                    <option>2025-Q4</option>
                    <option>2025-Q3</option>
                  </select>
                </div>
                <div>
                  <label className="label-text flex items-center gap-1">
                    <Globe className="w-3 h-3" /> 语言
                  </label>
                  <select
                    className="input-field"
                    value={config.language}
                    onChange={(e) =>
                      setConfig({ ...config, language: e.target.value as typeof config.language })
                    }
                  >
                    <option value="zh-CN">中文（简体）</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>

              <div className="rounded-lg bg-cream-50 border border-cream-200 p-4 space-y-3">
                <p className="text-xs font-medium text-ink-700 uppercase tracking-wider">
                  包含内容
                </p>
                {[
                  { key: 'includeCharts', label: '可视化图表', desc: '趋势图、分布图' },
                  { key: 'includeUncertainty', label: '不确定性分析', desc: '95% 置信区间（占位）' },
                  { key: 'includeSourceDetails', label: '排放源明细', desc: '逐条排放源数据' },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-start gap-3 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 w-4 h-4 rounded border-forest-300 text-forest-600 focus:ring-forest-500"
                      checked={config[opt.key as keyof typeof config] as boolean}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          [opt.key]: e.target.checked,
                        } as typeof config)
                      }
                    />
                    <div>
                      <p className="text-sm font-medium text-ink-900 group-hover:text-forest-700 transition-colors">
                        {opt.label}
                      </p>
                      <p className="text-xs text-ink-700">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              <button
                className="btn-primary w-full h-12 text-base"
                onClick={handleExport}
              >
                <Download className="w-5 h-5" />
                导出 {config.format.toUpperCase()} 报告
              </button>

              {lastExported && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-forest-50 text-forest-700 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  上次导出：{lastExported.format} · {lastExported.time}
                </div>
              )}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="font-serif-display text-lg font-semibold text-ink-900 mb-3">
              快速导出
            </h3>
            <div className="space-y-2">
              <button className="w-full btn-secondary justify-start" onClick={handleExport}>
                <FileDown className="w-4 h-4 text-forest-700" />
                当前期间排放数据 Excel
              </button>
              <button
                className="w-full btn-secondary justify-start"
                onClick={() => {
                  const r = getResult();
                  exportToPDF(r);
                }}
              >
                <FileText className="w-4 h-4 text-forest-700" />
                最新核算结果 PDF
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-6 bg-gradient-to-br from-cream-50 to-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-serif-display text-2xl font-semibold text-ink-900">
                  报告预览
                </h2>
                <p className="text-sm text-ink-700 mt-1">
                  {activeTemplate?.name} · {config.period} · {config.language === 'zh-CN' ? '中文' : 'English'}
                </p>
              </div>
              <FileBarChart className="w-8 h-8 text-forest-600" />
            </div>

            <div
              className="bg-white rounded-sm shadow-card border border-cream-200 mx-auto p-10"
              style={{ maxWidth: 560 }}
            >
              <div className="text-center border-b border-cream-200 pb-6 mb-6">
                <p className="text-[10px] text-ink-700 uppercase tracking-[0.2em] mb-2">
                  {config.language === 'zh-CN' ? '温室气体排放清单报告' : 'GHG Emission Report'}
                </p>
                <h1 className="font-serif-display text-2xl font-semibold text-ink-900">
                  {latestReport?.title || '2026年Q1温室气体排放报告'}
                </h1>
                <p className="text-xs text-ink-700 mt-3">
                  {latestReport?.organization || '示例科技有限公司'} · {config.period}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-serif-display text-base font-semibold text-forest-800 mb-2">
                    排放汇总
                  </h4>
                  <div className="rounded-md border border-cream-200 overflow-hidden text-xs">
                    <div className="grid grid-cols-3 bg-cream-50 py-2 px-3 font-medium">
                      <span>范围</span>
                      <span className="text-right">CO₂e (t)</span>
                      <span className="text-right">占比</span>
                    </div>
                    {getResult().scopeBreakdown.map((s, i) => (
                      <div
                        key={s.scope}
                        className={`grid grid-cols-3 py-2 px-3 ${
                          i < 2 ? 'border-b border-cream-100' : ''
                        }`}
                      >
                        <span>
                          {s.scope === 'SCOPE1' ? '范围 1' : s.scope === 'SCOPE2' ? '范围 2' : '范围 3'}
                        </span>
                        <span className="text-right font-mono">{(s.co2e / 1000).toFixed(2)}</span>
                        <span className="text-right font-mono">{s.percentage.toFixed(1)}%</span>
                      </div>
                    ))}
                    <div className="grid grid-cols-3 py-2 px-3 bg-forest-50 font-semibold text-forest-800">
                      <span>合计</span>
                      <span className="text-right font-mono">
                        {(getResult().totalCo2e / 1000).toFixed(2)}
                      </span>
                      <span className="text-right">100.0%</span>
                    </div>
                  </div>
                </div>

                {config.includeUncertainty && (
                  <div>
                    <h4 className="font-serif-display text-base font-semibold text-forest-800 mb-2">
                      不确定性
                    </h4>
                    <p className="text-xs text-ink-700">
                      95% CI: {(getResult().uncertainty.low / 1000).toFixed(2)} -{' '}
                      {(getResult().uncertainty.high / 1000).toFixed(2)} t CO₂e
                    </p>
                  </div>
                )}

                {config.includeSourceDetails && (
                  <div>
                    <h4 className="font-serif-display text-base font-semibold text-forest-800 mb-2">
                      排放源明细
                    </h4>
                    <div className="space-y-1">
                      {getResult()
                        .sourceBreakdown.slice(0, 4)
                        .map((s) => (
                          <div
                            key={s.sourceId}
                            className="flex justify-between text-xs py-1 border-b border-cream-100 last:border-0"
                          >
                            <span className="text-ink-800 truncate pr-2">{s.sourceName}</span>
                            <span className="font-mono text-ink-900 flex-shrink-0">
                              {s.co2e.toFixed(1)} kg
                            </span>
                          </div>
                        ))}
                      {getResult().sourceBreakdown.length > 4 && (
                        <p className="text-xs text-ink-700 text-center pt-1">
                          +{getResult().sourceBreakdown.length - 4} 更多排放源...
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-cream-200 text-center">
                <p className="text-[10px] text-ink-700/70">
                  Generated by Carbon Ledger
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="card p-5">
              <p className="text-xs font-medium text-ink-700 uppercase tracking-wider mb-2">
                排放源
              </p>
              <p className="font-serif-display text-2xl font-semibold text-ink-900">
                {sources.length}
              </p>
              <p className="text-xs text-ink-700 mt-1">个排放源将被导出</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-medium text-ink-700 uppercase tracking-wider mb-2">
                活动数据
              </p>
              <p className="font-serif-display text-2xl font-semibold text-ink-900">
                {activities.length}
              </p>
              <p className="text-xs text-ink-700 mt-1">条活动数据记录</p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-medium text-ink-700 uppercase tracking-wider mb-2">
                减排目标
              </p>
              <p className="font-serif-display text-2xl font-semibold text-ink-900">
                {targets.length}
              </p>
              <p className="text-xs text-ink-700 mt-1">项目标将包含在附录</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
