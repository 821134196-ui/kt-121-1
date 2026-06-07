import type { Scope } from '@/models/emission';
import { ScopeMeta } from '@/models/emission';
import { Flame, Zap, Network } from 'lucide-react';

interface ScopeTagProps {
  scope: Scope;
  size?: 'sm' | 'md';
}

export function ScopeTag({ scope, size = 'md' }: ScopeTagProps) {
  const meta = ScopeMeta[scope];
  const Icon = scope === 'SCOPE1' ? Flame : scope === 'SCOPE2' ? Zap : Network;
  const bgColor = scope === 'SCOPE1' ? 'bg-[#1B7A5B]/10 text-[#1B7A5B]' : scope === 'SCOPE2' ? 'bg-[#2A9D8F]/10 text-[#2A9D8F]' : 'bg-[#E9C46A]/20 text-[#8B6914]';
  return (
    <span className={`scope-tag ${bgColor} ${size === 'sm' ? 'text-[10px] px-2 py-0.5' : ''}`}>
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      {meta.label}
    </span>
  );
}

interface StatusBadgeProps {
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'pending' | 'completed' | 'running' | 'failed' | 'finalized' | 'review' | 'active' | 'deprecated' | 'at_risk' | 'achieved';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const map: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600',
    submitted: 'bg-blue-100 text-blue-700',
    approved: 'bg-forest-100 text-forest-700',
    rejected: 'bg-red-100 text-red-700',
    pending: 'bg-amber-100 text-amber-700',
    completed: 'bg-forest-100 text-forest-700',
    running: 'bg-blue-100 text-blue-700',
    failed: 'bg-red-100 text-red-700',
    finalized: 'bg-forest-700 text-white',
    review: 'bg-amber-100 text-amber-700',
    active: 'bg-forest-100 text-forest-700',
    deprecated: 'bg-gray-100 text-gray-500',
    at_risk: 'bg-red-100 text-red-700',
    achieved: 'bg-forest-100 text-forest-700',
  };
  const labelMap: Record<string, string> = {
    draft: '草稿',
    submitted: '已提交',
    approved: '已批准',
    rejected: '已拒绝',
    pending: '待审批',
    completed: '已完成',
    running: '计算中',
    failed: '失败',
    finalized: '已终稿',
    review: '审核中',
    active: '生效',
    deprecated: '已废弃',
    at_risk: '风险中',
    achieved: '已达成',
  };
  return <span className={`badge ${map[status] || 'bg-gray-100 text-gray-600'}`}>{labelMap[status] || status}</span>;
}

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: { value: number; label: string };
  accent?: string;
  icon?: React.ReactNode;
}

export function KpiCard({ title, value, subtitle, trend, accent = '#0F4C3A', icon }: KpiCardProps) {
  const trendPositive = trend && trend.value >= 0;
  return (
    <div className="card p-6 relative overflow-hidden">
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-5 -translate-y-16 translate-x-16"
        style={{ backgroundColor: accent }}
      />
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-medium text-ink-700 uppercase tracking-wider">{title}</p>
        </div>
        {icon && <div className="text-forest-600">{icon}</div>}
      </div>
      <div>
        <p className="font-serif-display text-4xl font-semibold text-ink-900 tracking-tight">{value}</p>
        {subtitle && <p className="text-sm text-ink-700 mt-1">{subtitle}</p>}
        {trend && (
          <p className={`text-sm mt-3 font-medium ${trendPositive ? 'text-red-600' : 'text-forest-600'}`}>
            {trendPositive ? '↑' : '↓'} {Math.abs(trend.value)}% {trend.label}
          </p>
        )}
      </div>
    </div>
  );
}
