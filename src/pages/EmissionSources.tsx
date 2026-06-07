import { useState } from 'react';
import { useEmissionStore } from '@/store/emissionStore';
import { ScopeTag, StatusBadge } from '@/components/ui/Tags';
import {
  Scope1Categories,
  Scope2Categories,
  Scope3Categories,
  ScopeMeta,
  type Scope,
} from '@/models/emission';
import { Plus, Download, Upload, ChevronRight, Filter, Edit2, Trash2, Flame, Zap, Network, Leaf } from 'lucide-react';

const scopeIcons = {
  SCOPE1: Flame,
  SCOPE2: Zap,
  SCOPE3: Network,
};

const scopeCategoryMap: Record<Scope, Array<{ key: string; label: string; examples?: string[] }>> = {
  SCOPE1: Scope1Categories,
  SCOPE2: Scope2Categories,
  SCOPE3: Scope3Categories,
};

export default function EmissionSources() {
  const { sources, activities, selectedScope, setSelectedScope, addSource, deleteSource } =
    useEmissionStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSource, setNewSource] = useState({
    name: '',
    scope: 'SCOPE1' as Scope,
    category: '',
    organization: '总部',
    facility: '',
    description: '',
  });

  const filteredSources = sources.filter((s) => {
    if (selectedScope !== 'all' && s.scope !== selectedScope) return false;
    if (selectedCategory && s.category !== selectedCategory) return false;
    return true;
  });

  const handleCreate = () => {
    if (!newSource.name || !newSource.category) return;
    addSource(newSource);
    setNewSource({
      name: '',
      scope: 'SCOPE1',
      category: '',
      organization: '总部',
      facility: '',
      description: '',
    });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif-display text-4xl font-semibold text-ink-900 tracking-tight">
            排放源管理
          </h1>
          <p className="text-ink-700 mt-2">
            按 GHG Protocol 范围1/2/3 管理排放源，录入活动数据
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary">
            <Download className="w-4 h-4" /> 下载模板
          </button>
          <button className="btn-secondary">
            <Upload className="w-4 h-4" /> 批量导入
          </button>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" /> 新增排放源
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {(['SCOPE1', 'SCOPE2', 'SCOPE3'] as Scope[]).map((s) => {
          const Icon = scopeIcons[s];
          const meta = ScopeMeta[s];
          const count = sources.filter((x) => x.scope === s).length;
          const isSelected = selectedScope === s;
          return (
            <button
              key={s}
              onClick={() => setSelectedScope(isSelected ? 'all' : s)}
              className={`text-left p-5 rounded-xl border transition-all ${
                isSelected
                  ? 'border-forest-500 bg-forest-50 shadow-card'
                  : 'border-cream-200 bg-white hover:border-forest-300 hover:shadow-soft'
              }`}
            >
              <div className="flex items-start justify-between">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${meta.color}15`, color: meta.color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-3xl font-serif-display font-semibold text-ink-900">
                  {count}
                </span>
              </div>
              <h3 className="mt-4 font-semibold text-ink-900">{meta.label}</h3>
              <p className="text-xs text-ink-700 mt-1 leading-relaxed">{meta.description}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-[260px_1fr] gap-5">
        <div className="card p-4 h-fit sticky top-24">
          <div className="flex items-center gap-2 mb-4 px-2">
            <Filter className="w-4 h-4 text-ink-700" />
            <span className="text-sm font-medium text-ink-800">分类筛选</span>
          </div>
          <div className="space-y-1">
            {(selectedScope === 'all' ? (['SCOPE1', 'SCOPE2', 'SCOPE3'] as Scope[]) : [selectedScope as Scope]).map(
              (scope) => (
                <div key={scope}>
                  <div className="px-2 py-2 flex items-center gap-2 text-xs font-semibold text-ink-700 uppercase tracking-wider">
                    <Leaf className="w-3.5 h-3.5" style={{ color: ScopeMeta[scope].color }} />
                    {ScopeMeta[scope].label}
                  </div>
                  <div className="space-y-0.5 mb-2">
                    {scopeCategoryMap[scope].map((cat) => {
                      const active = selectedCategory === cat.key;
                      return (
                        <button
                          key={cat.key}
                          onClick={() => setSelectedCategory(active ? null : cat.key)}
                          className={`w-full text-left px-4 py-2 rounded-md text-sm transition-colors ${
                            active
                              ? 'bg-forest-700 text-white'
                              : 'text-ink-800 hover:bg-cream-100'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ),
            )}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="card-header">
            <h2 className="font-serif-display text-xl font-semibold text-ink-900">
              排放源列表
              <span className="text-sm font-normal text-ink-700 ml-2">
                共 {filteredSources.length} 条
              </span>
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>排放源</th>
                  <th>范围</th>
                  <th>组织/设施</th>
                  <th>活动数据</th>
                  <th>最新期间</th>
                  <th>状态</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredSources.map((s) => {
                  const act = activities.filter((a) => a.sourceId === s.id);
                  const latest = act[0];
                  return (
                    <tr key={s.id}>
                      <td>
                        <div>
                          <p className="font-medium text-ink-900">{s.name}</p>
                          <p className="text-xs text-ink-700 mt-0.5">{s.category}</p>
                        </div>
                      </td>
                      <td>
                        <ScopeTag scope={s.scope} />
                      </td>
                      <td>
                        <p className="text-sm">{s.organization}</p>
                        {s.facility && <p className="text-xs text-ink-700">{s.facility}</p>}
                      </td>
                      <td className="font-medium">{act.length} 条</td>
                      <td>{latest?.period || '-'}</td>
                      <td>
                        {latest ? (
                          <StatusBadge status={latest.status} />
                        ) : (
                          <span className="text-xs text-ink-700/60">暂无数据</span>
                        )}
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button className="p-1.5 rounded-md hover:bg-cream-100 text-ink-700">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            className="p-1.5 rounded-md hover:bg-red-50 text-red-500"
                            onClick={() => deleteSource(s.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button className="p-1.5 rounded-md hover:bg-cream-100 text-ink-700">
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredSources.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-ink-700">
                      未找到匹配的排放源
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-ink-900/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg shadow-card">
            <div className="px-6 py-5 border-b border-cream-200">
              <h3 className="font-serif-display text-2xl font-semibold text-ink-900">
                新增排放源
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label-text">排放源名称</label>
                <input
                  className="input-field"
                  value={newSource.name}
                  onChange={(e) => setNewSource({ ...newSource, name: e.target.value })}
                  placeholder="如：1号锅炉（天然气）"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">范围</label>
                  <select
                    className="input-field"
                    value={newSource.scope}
                    onChange={(e) =>
                      setNewSource({ ...newSource, scope: e.target.value as Scope, category: '' })
                    }
                  >
                    <option value="SCOPE1">范围 1 · 直接排放</option>
                    <option value="SCOPE2">范围 2 · 间接能源</option>
                    <option value="SCOPE3">范围 3 · 价值链</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">类别</label>
                  <select
                    className="input-field"
                    value={newSource.category}
                    onChange={(e) => setNewSource({ ...newSource, category: e.target.value })}
                  >
                    <option value="">请选择</option>
                    {scopeCategoryMap[newSource.scope].map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">所属组织</label>
                  <input
                    className="input-field"
                    value={newSource.organization}
                    onChange={(e) => setNewSource({ ...newSource, organization: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">设施（可选）</label>
                  <input
                    className="input-field"
                    value={newSource.facility}
                    onChange={(e) => setNewSource({ ...newSource, facility: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="label-text">描述</label>
                <textarea
                  className="input-field min-h-[72px]"
                  value={newSource.description}
                  onChange={(e) => setNewSource({ ...newSource, description: e.target.value })}
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-cream-200 flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => setShowAddModal(false)}>
                取消
              </button>
              <button className="btn-primary" onClick={handleCreate}>
                创建
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
