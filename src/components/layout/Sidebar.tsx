import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Flame,
  Database,
  Calculator,
  FileBarChart,
  ClipboardCheck,
  Download,
  Leaf,
} from 'lucide-react';

const navigation = [
  { to: '/', label: '仪表盘', icon: LayoutDashboard, end: true },
  { to: '/emission-sources', label: '排放源管理', icon: Flame },
  { to: '/factor-library', label: '因子库', icon: Database },
  { to: '/calculation', label: '核算引擎', icon: Calculator },
  { to: '/reports', label: '报告中心', icon: FileBarChart },
  { to: '/audit', label: '审计追踪', icon: ClipboardCheck },
  { to: '/export', label: '数据导出', icon: Download },
];

export function Sidebar() {
  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-cream-200 flex flex-col h-screen sticky top-0">
      <div className="px-6 py-6 border-b border-cream-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-forest-700 flex items-center justify-center text-white">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif-display text-xl font-semibold text-ink-900 leading-tight">Carbon Ledger</h1>
            <p className="text-[11px] text-ink-700">企业碳排放核算平台</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-cream-200">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-9 h-9 rounded-full bg-forest-200 flex items-center justify-center text-forest-800 font-semibold text-sm">
            Z
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink-800 truncate">张分析师</p>
            <p className="text-xs text-ink-700">核算分析师</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
