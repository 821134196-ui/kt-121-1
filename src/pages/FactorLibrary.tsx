import { useState } from 'react';
import { useFactorStore } from '@/store/factorStore';
import { ScopeTag, StatusBadge } from '@/components/ui/Tags';
import { Plus, Search, RefreshCw, ArrowRightLeft, Database } from 'lucide-react';
import { UnitCategories, convertUnit } from '@/utils/unitConverter';
import type { UnitConversionRequest } from '@/models/factor';

export default function FactorLibrary() {
  const { factors, versions, activeVersion, setActiveVersion, addFactor } = useFactorStore();
  const [search, setSearch] = useState('');
  const [scopeFilter, setScopeFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [conversion, setConversion] = useState<UnitConversionRequest>({
    fromUnit: 't',
    toUnit: 'kg',
    value: 1,
  });
  const [convResult, setConvResult] = useState<number>(1000);

  const filtered = factors.filter((f) => {
    if (search && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (scopeFilter !== 'all' && f.scope !== scopeFilter) return false;
    return true;
  });

  const handleConvert = () => {
    const r = convertUnit(conversion);
    setConvResult(r.value);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif-display text-4xl font-semibold text-ink-900 tracking-tight">
            排放因子库
          </h1>
          <p className="text-ink-700 mt-2">
            管理 IPCC、国家及行业标准排放因子，支持单位换算
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary">
            <RefreshCw className="w-4 h-4" /> 同步因子库
          </button>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" /> 新增因子
          </button>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-5">
        <div className="space-y-5">
          <div className="card p-4">
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-700/50" />
                <input
                  className="input-field pl-9"
                  placeholder="搜索因子名称、类别..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                className="input-field w-auto"
                value={scopeFilter}
                onChange={(e) => setScopeFilter(e.target.value)}
              >
                <option value="all">全部范围</option>
                <option value="SCOPE1">范围 1</option>
                <option value="SCOPE2">范围 2</option>
                <option value="SCOPE3">范围 3</option>
              </select>
              <select
                className="input-field w-auto"
                value={activeVersion}
                onChange={(e) => setActiveVersion(e.target.value)}
              >
                {versions.map((v) => (
                  <option key={v.version} value={v.version}>
                    {v.version} · {v.status === 'active' ? '生效' : '废弃'}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>因子名称</th>
                    <th>范围</th>
                    <th>版本</th>
                    <th>来源</th>
                    <th>CO₂ 因子</th>
                    <th>单位</th>
                    <th>GWP</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((f) => (
                    <tr key={f.id}>
                      <td>
                        <div className="font-medium text-ink-900">{f.name}</div>
                        {f.description && (
                          <div className="text-xs text-ink-700 mt-0.5">{f.description}</div>
                        )}
                      </td>
                      <td>
                        <ScopeTag scope={f.scope} size="sm" />
                      </td>
                      <td className="text-sm font-mono">{f.version}</td>
                      <td className="text-sm">{f.source}</td>
                      <td className="font-medium text-ink-900">{f.co2Factor.toFixed(4)}</td>
                      <td className="text-xs text-ink-700">
                        {f.targetUnit}/{f.sourceUnit}
                      </td>
                      <td className="text-xs">{f.gwpVersion}</td>
                      <td>
                        <StatusBadge
                          status={versions.find((v) => v.version === f.version)?.status || 'active'}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="font-serif-display text-xl font-semibold text-ink-900">因子版本</h2>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-2 gap-3">
                {versions.map((v) => (
                  <div
                    key={v.version}
                    className={`p-4 rounded-lg border transition-colors ${
                      v.version === activeVersion
                        ? 'border-forest-500 bg-forest-50'
                        : 'border-cream-200 bg-white hover:border-forest-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-sm font-semibold text-ink-900">
                        {v.version}
                      </span>
                      <StatusBadge status={v.status} />
                    </div>
                    <p className="text-xs text-ink-700 mb-1">{v.description}</p>
                    <div className="flex items-center justify-between text-xs text-ink-700 mt-2 pt-2 border-t border-cream-100">
                      <span>
                        <Database className="w-3 h-3 inline mr-1" />
                        {v.sourceCount} 个因子
                      </span>
                      <span>{v.publishedAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card h-fit sticky top-24">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-forest-600" />
              <h2 className="font-serif-display text-xl font-semibold text-ink-900">单位换算</h2>
            </div>
          </div>
          <div className="card-body space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">数值</label>
                <input
                  type="number"
                  className="input-field"
                  value={conversion.value}
                  onChange={(e) =>
                    setConversion({ ...conversion, value: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="label-text">类别</label>
                <select className="input-field">
                  {UnitCategories.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
              <div>
                <label className="label-text">源单位</label>
                <select
                  className="input-field"
                  value={conversion.fromUnit}
                  onChange={(e) => setConversion({ ...conversion, fromUnit: e.target.value })}
                >
                  {UnitCategories.flatMap((c) =>
                    c.units.map((u) => (
                      <option key={`${c.key}-${u.key}`} value={u.key}>
                        {u.symbol} · {u.label}
                      </option>
                    )),
                  )}
                </select>
              </div>
              <ArrowRightLeft className="w-4 h-4 text-ink-700 mb-2.5" />
              <div>
                <label className="label-text">目标单位</label>
                <select
                  className="input-field"
                  value={conversion.toUnit}
                  onChange={(e) => setConversion({ ...conversion, toUnit: e.target.value })}
                >
                  {UnitCategories.flatMap((c) =>
                    c.units.map((u) => (
                      <option key={`${c.key}-${u.key}`} value={u.key}>
                        {u.symbol} · {u.label}
                      </option>
                    )),
                  )}
                </select>
              </div>
            </div>
            <button className="btn-primary w-full" onClick={handleConvert}>
              换算
            </button>
            <div className="rounded-lg bg-cream-50 p-4 border border-cream-200">
              <p className="text-xs text-ink-700 mb-1">换算结果</p>
              <p className="font-serif-display text-3xl font-semibold text-forest-700">
                {convResult.toLocaleString(undefined, { maximumFractionDigits: 4 })}
              </p>
              <p className="text-sm text-ink-700 mt-1">
                {conversion.value} {conversion.fromUnit} ={' '}
                <span className="font-medium">{convResult.toFixed(4)}</span> {conversion.toUnit}
              </p>
            </div>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-ink-900/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-xl shadow-card max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-5 border-b border-cream-200 sticky top-0 bg-white">
              <h3 className="font-serif-display text-2xl font-semibold text-ink-900">
                新增排放因子
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="label-text">因子名称</label>
                  <input className="input-field" placeholder="如：天然气燃烧（IPCC 2006）" />
                </div>
                <div>
                  <label className="label-text">范围</label>
                  <select className="input-field">
                    <option>SCOPE1</option>
                    <option>SCOPE2</option>
                    <option>SCOPE3</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">版本</label>
                  <select className="input-field">
                    {versions.map((v) => (
                      <option key={v.version}>{v.version}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">CO₂ 因子</label>
                  <input type="number" className="input-field" step="0.0001" />
                </div>
                <div>
                  <label className="label-text">GWP 版本</label>
                  <select className="input-field">
                    <option>AR5</option>
                    <option>AR6</option>
                    <option>AR4</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">源单位</label>
                  <input className="input-field" placeholder="如 Nm3, kWh, t" />
                </div>
                <div>
                  <label className="label-text">目标单位</label>
                  <input className="input-field" defaultValue="kgCO2e" />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-cream-200 flex justify-end gap-2 sticky bottom-0 bg-white">
              <button className="btn-secondary" onClick={() => setShowAddModal(false)}>
                取消
              </button>
              <button className="btn-primary">保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
