import { useState } from 'react';
import { useAppStore } from '@/store/auditStore';
import { StatusBadge } from '@/components/ui/Tags';
import {
  ClipboardCheck,
  History,
  CheckCircle2,
  XCircle,
  User,
  Calendar,
  Filter,
  ChevronDown,
  Search,
} from 'lucide-react';
import type { AuditAction, AuditEntityType, ApprovalStatus } from '@/models/audit';

const actionLabels: Record<AuditAction, string> = {
  CREATE: '创建',
  UPDATE: '更新',
  DELETE: '删除',
  SUBMIT: '提交',
  APPROVE: '批准',
  REJECT: '拒绝',
  EXPORT: '导出',
  CALCULATE: '核算',
};

const actionColors: Record<AuditAction, string> = {
  CREATE: 'bg-blue-100 text-blue-700',
  UPDATE: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-red-100 text-red-700',
  SUBMIT: 'bg-purple-100 text-purple-700',
  APPROVE: 'bg-forest-100 text-forest-700',
  REJECT: 'bg-red-100 text-red-700',
  EXPORT: 'bg-sage-400/20 text-sage-500',
  CALCULATE: 'bg-forest-100 text-forest-700',
};

const entityLabels: Record<AuditEntityType, string> = {
  EMISSION_SOURCE: '排放源',
  ACTIVITY_DATA: '活动数据',
  EMISSION_FACTOR: '排放因子',
  CALCULATION_TASK: '核算任务',
  REPORT: '报告',
  REDUCTION_TARGET: '减排目标',
  USER: '用户',
};

export default function AuditTrail() {
  const { auditLogs, approvals, approveRequest, rejectRequest } = useAppStore();
  const [activeTab, setActiveTab] = useState<'logs' | 'approvals'>('approvals');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedLog, setSelectedLog] = useState<string | null>(null);

  const filteredLogs = auditLogs.filter((log) => {
    if (actionFilter !== 'all' && log.action !== actionFilter) return false;
    if (entityFilter !== 'all' && log.entityType !== entityFilter) return false;
    if (search && !(log.entityName || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const processedApprovals = approvals.filter((a) => a.status !== 'pending');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-4xl font-semibold text-ink-900 tracking-tight">
          审计追踪
        </h1>
        <p className="text-ink-700 mt-2">数据变更留痕、审批流程与操作日志</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-ink-700 uppercase tracking-wider">待审批</p>
            <ClipboardCheck className="w-5 h-5 text-amber-600" />
          </div>
          <p className="font-serif-display text-3xl font-semibold text-ink-900">
            {pendingApprovals.length}
          </p>
          <p className="text-xs text-ink-700 mt-1">待处理审批请求</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-ink-700 uppercase tracking-wider">已通过</p>
            <CheckCircle2 className="w-5 h-5 text-forest-600" />
          </div>
          <p className="font-serif-display text-3xl font-semibold text-forest-700">
            {processedApprovals.filter((a) => a.status === 'approved').length}
          </p>
          <p className="text-xs text-ink-700 mt-1">本月已批准</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-ink-700 uppercase tracking-wider">日志总数</p>
            <History className="w-5 h-5 text-ink-700" />
          </div>
          <p className="font-serif-display text-3xl font-semibold text-ink-900">
            {auditLogs.length}
          </p>
          <p className="text-xs text-ink-700 mt-1">系统操作记录</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-ink-700 uppercase tracking-wider">活跃用户</p>
            <User className="w-5 h-5 text-sage-500" />
          </div>
          <p className="font-serif-display text-3xl font-semibold text-ink-900">
            {new Set(auditLogs.map((l) => l.operator)).size}
          </p>
          <p className="text-xs text-ink-700 mt-1">近 30 天</p>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-cream-200">
        {[
          { key: 'approvals', label: '审批管理', icon: ClipboardCheck, count: pendingApprovals.length },
          { key: 'logs', label: '操作日志', icon: History, count: auditLogs.length },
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
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  active ? 'bg-forest-700 text-white' : 'bg-cream-200 text-ink-700'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {activeTab === 'approvals' && (
        <div className="space-y-5">
          {pendingApprovals.length > 0 && (
            <div>
              <h2 className="font-serif-display text-xl font-semibold text-ink-900 mb-3">
                待审批 <span className="text-sm font-normal text-ink-700">（占位功能）</span>
              </h2>
              <div className="space-y-3">
                {pendingApprovals.map((a) => (
                  <div key={a.id} className="card p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 flex-shrink-0">
                          <ClipboardCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-medium text-ink-900">{a.entityName}</h3>
                            <span className="text-xs text-ink-700 bg-cream-100 px-2 py-0.5 rounded">
                              {a.entityType === 'ACTIVITY_DATA'
                                ? '活动数据'
                                : a.entityType === 'REPORT'
                                  ? '报告'
                                  : '核算结果'}
                            </span>
                            <StatusBadge status={a.status as ApprovalStatus} />
                          </div>
                          <div className="flex items-center gap-4 text-xs text-ink-700">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" /> {a.submitter}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />{' '}
                              {new Date(a.submittedAt).toLocaleString('zh-CN')}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          className="btn-danger"
                          onClick={() => rejectRequest(a.id, '审核员', '需补充数据')}
                        >
                          <XCircle className="w-4 h-4" /> 拒绝
                        </button>
                        <button
                          className="btn-primary"
                          onClick={() => approveRequest(a.id, '审核员', '数据合规')}
                        >
                          <CheckCircle2 className="w-4 h-4" /> 批准
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {processedApprovals.length > 0 && (
            <div>
              <h2 className="font-serif-display text-xl font-semibold text-ink-900 mb-3">
                已处理
              </h2>
              <div className="card overflow-hidden">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>审批项</th>
                      <th>类型</th>
                      <th>提交人</th>
                      <th>审批人</th>
                      <th>提交时间</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {processedApprovals.map((a) => (
                      <tr key={a.id}>
                        <td className="font-medium">{a.entityName}</td>
                        <td>
                          {a.entityType === 'ACTIVITY_DATA'
                            ? '活动数据'
                            : a.entityType === 'REPORT'
                              ? '报告'
                              : '核算结果'}
                        </td>
                        <td>{a.submitter}</td>
                        <td>{a.approver || '-'}</td>
                        <td className="text-xs">{new Date(a.submittedAt).toLocaleString('zh-CN')}</td>
                        <td>
                          <StatusBadge status={a.status as ApprovalStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'logs' && (
        <div>
          <div className="card p-4 mb-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-700/50" />
                <input
                  className="input-field pl-9"
                  placeholder="搜索操作对象..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-ink-700" />
                <select
                  className="input-field w-auto"
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                >
                  <option value="all">全部操作</option>
                  {Object.entries(actionLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
                <select
                  className="input-field w-auto"
                  value={entityFilter}
                  onChange={(e) => setEntityFilter(e.target.value)}
                >
                  <option value="all">全部对象</option>
                  {Object.entries(entityLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="card overflow-hidden">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-8"></th>
                  <th>操作</th>
                  <th>对象</th>
                  <th>对象类型</th>
                  <th>操作人</th>
                  <th>角色</th>
                  <th>时间</th>
                  <th>IP</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => {
                  const expanded = selectedLog === log.id;
                  const hasData = log.beforeData || log.afterData;
                  return (
                    <>
                      <tr
                        key={log.id}
                        className={hasData ? 'cursor-pointer' : ''}
                        onClick={() => hasData && setSelectedLog(expanded ? null : log.id)}
                      >
                        <td>
                          {hasData && (
                            <ChevronDown
                              className={`w-4 h-4 text-ink-700 transition-transform ${
                                expanded ? 'rotate-180' : ''
                              }`}
                            />
                          )}
                        </td>
                        <td>
                          <span className={`badge ${actionColors[log.action]}`}>
                            {actionLabels[log.action]}
                          </span>
                        </td>
                        <td className="font-medium">{log.entityName || log.entityId}</td>
                        <td className="text-sm">{entityLabels[log.entityType] || log.entityType}</td>
                        <td className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-forest-100 flex items-center justify-center text-[10px] font-medium text-forest-700">
                            {log.operator.slice(0, 1)}
                          </div>
                          {log.operator}
                        </td>
                        <td className="text-sm text-ink-700">{log.operatorRole}</td>
                        <td className="text-xs text-ink-700 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString('zh-CN')}
                        </td>
                        <td className="text-xs font-mono text-ink-700">{log.ipAddress || '-'}</td>
                      </tr>
                      {expanded && hasData && (
                        <tr>
                          <td colSpan={8} className="bg-cream-50 p-4">
                            <div className="grid grid-cols-2 gap-4">
                              {log.beforeData && (
                                <div>
                                  <p className="text-xs font-medium text-ink-700 uppercase tracking-wider mb-2">
                                    变更前
                                  </p>
                                  <pre className="bg-white p-3 rounded-lg border border-cream-200 text-xs overflow-auto font-mono text-ink-800">
                                    {JSON.stringify(log.beforeData, null, 2)}
                                  </pre>
                                </div>
                              )}
                              {log.afterData && (
                                <div>
                                  <p className="text-xs font-medium text-ink-700 uppercase tracking-wider mb-2">
                                    变更后
                                  </p>
                                  <pre className="bg-white p-3 rounded-lg border border-cream-200 text-xs overflow-auto font-mono text-ink-800">
                                    {JSON.stringify(log.afterData, null, 2)}
                                  </pre>
                                </div>
                              )}
                            </div>
                            {log.remarks && (
                              <p className="mt-3 text-sm text-ink-700 flex items-center gap-2">
                                <span className="badge bg-cream-200">备注</span>
                                {log.remarks}
                              </p>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
