import { KpiCard, ScopeTag, StatusBadge } from '@/components/ui/Tags';
import {
  TrendChart,
  ScopePieChart,
  CategoryBarChart,
  TargetGauge,
} from '@/components/charts/CarbonCharts';
import { useCalculationStore } from '@/store/calculationStore';
import { useEmissionStore } from '@/store/emissionStore';
import { useAppStore } from '@/store/auditStore';
import { Leaf, Target, Activity, FileCheck, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CalculationResult } from '@/models/calculation';
import { calculateEmissions } from '@/engine/calculator';
import { useFactorStore } from '@/store/factorStore';

export default function Dashboard() {
  const { targets } = useCalculationStore();
  const { sources, activities } = useEmissionStore();
  const { factors } = useFactorStore();
  const { approvals } = useAppStore();
  const [result, setResult] = useState<CalculationResult | null>(null);

  useEffect(() => {
    const r = calculateEmissions(
      {
        name: '2026年Q1组织级核算',
        dimension: 'organization',
        dimensionValue: '全公司',
        factorVersion: 'CN-2024',
        period: '2026-Q1',
      },
      sources,
      activities,
      factors,
    );
    setResult(r);
  }, [sources, activities, factors]);

  if (!result) return null;

  const totalTons = result.totalCo2e / 1000;
  const scope1Tons = result.scopeBreakdown.find((s) => s.scope === 'SCOPE1')?.co2e / 1000 || 0;
  const scope2Tons = result.scopeBreakdown.find((s) => s.scope === 'SCOPE2')?.co2e / 1000 || 0;
  const scope3Tons = result.scopeBreakdown.find((s) => s.scope === 'SCOPE3')?.co2e / 1000 || 0;

  const pieData = [
    { scope: '范围 1', value: scope1Tons * 1000, color: '#1B7A5B' },
    { scope: '范围 2', value: scope2Tons * 1000, color: '#2A9D8F' },
    { scope: '范围 3', value: scope3Tons * 1000, color: '#E9C46A' },
  ].filter((d) => d.value > 0);

  const pendingCount = approvals.filter((a) => a.status === 'pending').length;
  const mainTarget = targets[0];
  const targetProgress = mainTarget
    ? ((mainTarget.baseEmission - (result.totalCo2e / 1000) * 4) / mainTarget.baseEmission) * 100
    : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-display text-4xl font-semibold text-ink-900 tracking-tight">
          碳排放总览
        </h1>
        <p className="text-ink-700 mt-2">
          2026 年第一季度 · 组织层级核算 · 因子版本 CN-2024
        </p>
      </div>

      <div className="grid grid-cols-4 gap-5">
        <KpiCard
          title="总排放量"
          value={`${totalTons.toFixed(1)} t`}
          subtitle="CO₂ 当量"
          trend={{ value: -3.2, label: '同比去年' }}
          accent="#0F4C3A"
          icon={<Leaf className="w-5 h-5" />}
        />
        <KpiCard
          title="范围 1 直接"
          value={`${scope1Tons.toFixed(1)} t`}
          subtitle="固定燃烧 / 移动源 / 逸散"
          accent="#1B7A5B"
          icon={<Activity className="w-5 h-5" />}
        />
        <KpiCard
          title="范围 2 能源"
          value={`${scope2Tons.toFixed(1)} t`}
          subtitle="电力 / 蒸汽 / 热力"
          accent="#2A9D8F"
          icon={<Activity className="w-5 h-5" />}
        />
        <KpiCard
          title="范围 3 价值链"
          value={`${scope3Tons.toFixed(1)} t`}
          subtitle="上下游间接排放"
          accent="#D4A373"
          icon={<Activity className="w-5 h-5" />}
        />
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="card col-span-2">
          <div className="card-header">
            <div>
              <h2 className="font-serif-display text-xl font-semibold text-ink-900">排放趋势</h2>
              <p className="text-sm text-ink-700 mt-0.5">近四个季度 CO₂e 排放总量</p>
            </div>
            <button className="btn-ghost text-xs">
              查看详情 <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="card-body">
            <TrendChart data={result.trend} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="font-serif-display text-xl font-semibold text-ink-900">范围分布</h2>
              <p className="text-sm text-ink-700 mt-0.5">2026-Q1</p>
            </div>
          </div>
          <div className="card-body">
            <ScopePieChart data={pieData} />
            <div className="space-y-2 mt-2 pt-4 border-t border-cream-200">
              {pieData.map((d) => (
                <div key={d.scope} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="text-ink-800">{d.scope}</span>
                  </div>
                  <span className="font-medium text-ink-900">
                    {(d.value / 1000).toFixed(1)} t
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="card col-span-2">
          <div className="card-header">
            <div>
              <h2 className="font-serif-display text-xl font-semibold text-ink-900">
                分类排放明细
              </h2>
              <p className="text-sm text-ink-700 mt-0.5">按排放源类别统计</p>
            </div>
          </div>
          <div className="card-body">
            <CategoryBarChart
              categories={result.categoryBreakdown.map((c) => c.category)}
              values={result.categoryBreakdown.map((c) => c.co2e / 1000)}
              colors={result.categoryBreakdown.map((c) =>
                c.scope === 'SCOPE1' ? '#1B7A5B' : c.scope === 'SCOPE2' ? '#2A9D8F' : '#E9C46A',
              )}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="font-serif-display text-xl font-semibold text-ink-900">
                减排目标进度
              </h2>
              <p className="text-sm text-ink-700 mt-0.5">{mainTarget?.name}</p>
            </div>
            <Target className="w-5 h-5 text-forest-600" />
          </div>
          <div className="card-body">
            <TargetGauge value={Math.max(0, targetProgress)} max={100} label="目标完成度" />
            <div className="mt-2 space-y-2 pt-4 border-t border-cream-200">
              <div className="flex justify-between text-sm">
                <span className="text-ink-700">基期（{mainTarget?.baseYear}）</span>
                <span className="font-medium text-ink-900">
                  {mainTarget?.baseEmission.toLocaleString()} t
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-700">目标（{mainTarget?.targetYear}）</span>
                <span className="font-medium text-ink-900">
                  {mainTarget?.targetEmission.toLocaleString()} t
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-700">当前年化估算</span>
                <span className="font-medium text-forest-700">
                  {((result.totalCo2e / 1000) * 4).toFixed(0)} t
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <div className="card">
          <div className="card-header">
            <h2 className="font-serif-display text-xl font-semibold text-ink-900">
              最近排放源
            </h2>
            <span className="text-xs text-ink-700">{sources.length} 个排放源</span>
          </div>
          <div className="divide-y divide-cream-100">
            {sources.slice(0, 5).map((s) => (
              <div
                key={s.id}
                className="px-6 py-3.5 flex items-center justify-between hover:bg-cream-50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ScopeTag scope={s.scope} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink-900 truncate">{s.name}</p>
                    <p className="text-xs text-ink-700 truncate">{s.organization}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-ink-700/50 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <h2 className="font-serif-display text-xl font-semibold text-ink-900">待办审批</h2>
              {pendingCount > 0 && (
                <span className="badge bg-amber-500 text-white">{pendingCount}</span>
              )}
            </div>
            <button className="btn-ghost text-xs flex items-center gap-1">
              <FileCheck className="w-4 h-4" /> 全部
            </button>
          </div>
          <div className="divide-y divide-cream-100">
            {approvals.slice(0, 5).map((a) => (
              <div
                key={a.id}
                className="px-6 py-3.5 flex items-center justify-between hover:bg-cream-50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink-900 truncate">{a.entityName}</p>
                  <p className="text-xs text-ink-700">
                    {a.submitter} 提交 · {new Date(a.submittedAt).toLocaleDateString('zh-CN')}
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
