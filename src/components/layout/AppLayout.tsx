import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { useLocation } from 'react-router-dom';
import { ChevronRight, Bell, Search } from 'lucide-react';

const breadcrumbMap: Record<string, string> = {
  '': '仪表盘',
  'emission-sources': '排放源管理',
  'factor-library': '因子库',
  calculation: '核算引擎',
  reports: '报告中心',
  audit: '审计追踪',
  export: '数据导出',
};

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);
  const pageTitle = breadcrumbMap[segments[0] || ''] || '仪表盘';

  return (
    <div className="flex min-h-screen bg-cream-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur border-b border-cream-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm text-ink-700">
            <span className="text-ink-700/60">首页</span>
            <ChevronRight className="w-4 h-4 text-ink-700/40" />
            <span className="text-forest-700 font-medium">{pageTitle}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-700/50" />
              <input
                type="text"
                placeholder="搜索排放源、因子..."
                className="pl-9 pr-4 py-2 w-64 rounded-lg border border-cream-200 bg-cream-50 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500/30 focus:border-forest-500"
              />
            </div>
            <button className="relative p-2 rounded-lg hover:bg-cream-100 transition-colors">
              <Bell className="w-5 h-5 text-ink-700" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
            </button>
          </div>
        </header>
        <main className="flex-1 p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
