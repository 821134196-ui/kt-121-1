import { useState } from 'react';
import { useCalculationStore } from '@/store/calculationStore';
import { useFactorStore } from '@/store/factorStore';
import { useEmissionStore } from '@/store/emissionStore';
import { ScopeTag, StatusBadge, KpiCard } from '@/components/ui/Tags';
import { ScopePieChart, TrendChart, CategoryBarChart } from '@/components/charts/CarbonCharts';
import {
  Play,
  Building2,
  Package,
  FolderKanban,
  ChevronRight,
  AlertTriangle,
  FileDown,
  Target,
  RefreshCw,
} from 'lucide-react';
import type { CalculationDimension, CalculationResult, CalculationRunRequest } from '@/models/calculation';

export default function CalculationEngine() {
  const { tasks, runCalculation, results, activeResultId, setActiveResultId, targets } =
    useCalculationStore();
  const { versions } = useFactorStore();
  const { sources } = useEmissionStore();

  const [config, setConfig] = useState<CalculationRunRequest>({
    name: '',
    dimension: 'organization',
    dimensionValue: '全公司',
    factorVersion: 'CN-2024',
    period: '2026-Q1',
  });
  const [isCalculating, setIsCalculating] = useState(false);

  const currentResult: CalculationResult | undefined =
    results.find((r) => r.id === activeResultId) || results[results.length - 1];

  const handleRun = () => {
    if (!config.name) return;
    setIsCalculating(true);
    setTimeout(() => {
      runCalculation(config);
      setIsCalculating(false);
    }, 800);
  };

  const dimensionOptions: { key: CalculationDimension; label: string; icon: typeof Building2; hint: string }[] = [
    { key: 'organization', label: '组织层级', icon: Building2, hint: '按组织架构汇总排放' },
    { key: 'product', label: '产品层级', icon: Package, hint: '产品碳足迹核算' },
    { key: 'project', label: '项目层级', icon: FolderKanban, hint: '特定项目排放汇总' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif-display text-4xl font-semibold text-ink-900 tracking-tight">
            核算引擎
          </h1>
          <p className="text-ink-700 mt-2">
            多维度汇总核算排放数据，支持不确定性分析占位
          </p>
        </div>
      </div>

      <div className="grid grid-cols-[360px_1fr] gap-5">
        <div className="card h-fit sticky top-24">
          <div className="card-header">
            <h2 className="font-serif-display text-xl font-semibold text-ink-900">核算配置</h2>
          </div>
          <div className="card-body space-y-4">
            <div>
              <label className="label-text">核算任务名称</label>
              <input
                className="input-field"
                placeholder="如：2026年Q1组织级核算"
                value={config.name}
                onChange={(e) => setConfig({ ...config, name: e.target.value })}
              />
            </div>

            <div>
              <label className="label-text">核算维度</label>
              <div className="space-y-2">
                {dimensionOptions.map((d) => {
                  const Icon = d.icon;
                  const active = config.dimension === d.key;
                  return (
                    <button
                      key={d.key}
                      onClick={() => setConfig({ ...config, dimension: d.key })}
                      className={`w-full text-left p-3 rounded-lg border transition-all ${
                        active
                          ? 'border-forest-500 bg-forest-50'
                          : 'border-cream-200 hover:border-forest-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-md flex items-center justify-center ${
                            active ? 'bg-forest-700 text-white' : 'bg-cream-100 text-ink-700'
                          }`}
                        >
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <p className="font-medium text-ink-900 text-sm">{d.label}</p>
                          <p className="text-xs text-ink-700">{d.hint}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">维度值</label>
                <input
                  className="input-field"
                  value={config.dimensionValue}
                  onChange={(e) => setConfig({ ...config, dimensionValue: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">核算期间</label>
                <select
                  className="input-field"
                  value={config.period}
                  onChange={(e) => setConfig({ ...config, period: e.target.value })}
                >
                  <option>2026-Q1</option>
                  <option>2025-Q4</option>
                  <option>2025-Q3</option>
                  <option>2025-Q2</option>
                  <option>2025 全年</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label-text">排放因子版本</label>
              <select
                className="input-field"
                value={config.factorVersion}
                onChange={(e) => setConfig({ ...config, factorVersion: e.target.value })}
              >
                {versions.map((v) => (
                  <option key={v.version} value={v.version}>
                    {v.version} · {v.status === 'active' ? '生效中' : '已废弃'}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-lg bg-cream-50 border border-cream-200 p-3">
              <p className="text-xs text-ink-700">
                <RefreshCw className="w-3 h-3 inline mr-1.5 -mt-0.5" />
                本次将核算 <span className="font-medium text-ink-900">{sources.length}</span>{' '}
                个排放源
              </p>
            </div>

            <button
              className="btn-primary w-full h-11 text-base"
              onClick={handleRun}
              disabled={isCalculating || !config.name}
            >
              {isCalculating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  核算进行中...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  执行核算
                </>
              )}
            </button>
          </div>
        </div>

        <div className="space-y-5">
          {currentResult ? (
            <>
              <div className="grid grid-cols-4 gap-4">
                <KpiCard
                  title="总排放量"
                  value={`${(currentResult.totalCo2e / 1000).toFixed(2)} t`}
                  subtitle="CO₂ 当量"
                  accent="#0F4C3A"
                  icon={<Target className="w-5 h-5" />}
                />
                {currentResult.scopeBreakdown.map((s) => (
                  <KpiCard
                    key={s.scope}
                    title={s.scope === 'SCOPE1' ? '范围 1' : s.scope === 'SCOPE2' ? '范围 2' : '范围 3'}
                    value={`${(s.co2e / 1000).toFixed(2)} t`}
                    subtitle={`占比 ${s.percentage.toFixed(1)}%`}
                    accent={s.scope === 'SCOPE1' ? '#1B7A5B' : s.scope === 'SCOPE2' ? '#2A9D8F' : '#E9C46A'}
                  />
                ))}
              </div>

              <div className="grid grid-cols-3 gap-5">
                <div className="card col-span-2">
                  <div className="card-header">
                    <h2 className="font-serif-display text-xl font-semibold text-ink-900">
                      排放趋势
                    </h2>
                    <span className="text-xs text-ink-700">{currentResult.period}</span>
                  </div>
                  <div className="card-body">
                    <TrendChart data={currentResult.trend} />
                  </div>
                </div>
                <div className="card">
                  <div className="card-header">
                    <h2 className="font-serif-display text-xl font-semibold text-ink-900">
                      范围分布
                    </h2>
                  </div>
                  <div className="card-body">
                    <ScopePieChart
                      data={currentResult.scopeBreakdown.map((s) => ({
                        scope: s.scope === 'SCOPE1' ? '范围 1' : s.scope === 'SCOPE2' ? '范围 2' : '范围 3',
                        value: s.co2e,
                        color: s.scope === 'SCOPE1' ? '#1B7A5B' : s.scope === 'SCOPE2' ? '#2A9D8F' : '#E9C46A',
                      }))}
                    />
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h2 className="font-serif-display text-xl font-semibold text-ink-900">
                    分类排放明细
                  </h2>
                  <FileDown className="w-4 h-4 text-ink-700" />
                </div>
                <div className="card-body">
                  <CategoryBarChart
                    categories={currentResult.categoryBreakdown.map((c) => c.category)}
                    values={currentResult.categoryBreakdown.map((c) => c.co2e / 1000)}
                    colors={currentResult.categoryBreakdown.map((c) =>
                      c.scope === 'SCOPE1' ? '#1B7A5B' : c.scope === 'SCOPE2' ? '#2A9D8F' : '#E9C46A',
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="card p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-serif-display text-lg font-semibold text-ink-900">
                        不确定性分析
                      </h3>
                      <p className="text-xs text-ink-700">占位功能 · 蒙特卡洛模拟</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-ink-700">置信区间（95%）</span>
                      <span className="font-mono font-medium text-ink-900">
                        {(currentResult.uncertainty.low / 1000).toFixed(2)} -{' '}
                        {(currentResult.uncertainty.high / 1000).toFixed(2)} t
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-cream-100 overflow-hidden relative">
                      <div
                        className="absolute inset-y-0 bg-gradient-to-r from-forest-200 via-forest-500 to-forest-200"
                        style={{ left: '5%', right: '5%' }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-forest-800"
                        style={{ left: '50%' }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-ink-700">
                      <span>下限</span>
                      <span>中位值 {(currentResult.uncertainty.mid / 1000).toFixed(2)} t</span>
                      <span>上限</span>
                    </div>
                    <p className="text-xs text-ink-700 pt-3 border-t border-cream-100">
                      方法：{currentResult.uncertainty.method} · 置信度：
                      {currentResult.uncertainty.confidenceLevel}
                    </p>
                  </div>
                </div>

                <div className="card overflow-hidden">
                  <div className="card-header">
                    <h2 className="font-serif-display text-xl font-semibold text-ink-900">
                      核算任务历史
                    </h2>
                  </div>
                  <div className="divide-y divide-cream-100 max-h-[320px] overflow-y-auto">
                    {[...tasks]
                      .reverse()
                      .slice(0, 8)
                      .map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setActiveResultId(null)}
                          className="w-full px-6 py-3.5 flex items-center justify-between hover:bg-cream-50 transition-colors text-left"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-ink-900 truncate">{t.name}</p>
                            <p className="text-xs text-ink-700">
                              {t.dimensionValue} · {t.period} ·{' '}
                              {new Date(t.createdAt).toLocaleDateString('zh-CN')}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <StatusBadge status={t.status} />
                            <ChevronRight className="w-4 h-4 text-ink-700/50" />
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              <div className="card overflow-hidden">
                <div className="card-header">
                  <h2 className="font-serif-display text-xl font-semibold text-ink-900">
                    排放源明细
                  </h2>
                  <span className="text-xs text-ink-700">
                    共 {currentResult.sourceBreakdown.length} 项
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>排放源</th>
                        <th>范围</th>
                        <th>活动数据</th>
                        <th>排放因子</th>
                        <th className="text-right">CO₂e (kg)</th>
                        <th className="text-right">占比</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentResult.sourceBreakdown.map((s) => (
                        <tr key={s.sourceId}>
                          <td>
                            <p className="font-medium text-ink-900">{s.sourceName}</p>
                            <p className="text-xs text-ink-700">{s.category}</p>
                          </td>
                          <td>
                            <ScopeTag scope={s.scope} size="sm" />
                          </td>
                          <td className="font-mono text-sm">
                            {s.activityValue} {s.activityUnit}
                          </td>
                          <td className="font-mono text-sm">{s.emissionFactor.toFixed(4)}</td>
                          <td className="text-right font-mono font-medium text-ink-900">
                            {s.co2e.toFixed(2)}
                          </td>
                          <td className="text-right text-sm">
                            {((s.co2e / currentResult.totalCo2e) * 100).toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="card p-16 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-2xl bg-forest-100 flex items-center justify-center mb-5">
                <Play className="w-10 h-10 text-forest-700" />
              </div>
              <h3 className="font-serif-display text-2xl font-semibold text-ink-900 mb-2">
                开始新的核算
              </h3>
              <p className="text-ink-700 max-w-md">
                在左侧配置核算维度、期间和因子版本，点击「执行核算」即可生成排放结果。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
