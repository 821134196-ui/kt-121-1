import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import Dashboard from '@/pages/Dashboard';
import EmissionSources from '@/pages/EmissionSources';
import FactorLibrary from '@/pages/FactorLibrary';
import CalculationEngine from '@/pages/CalculationEngine';
import ReportCenter from '@/pages/ReportCenter';
import AuditTrail from '@/pages/AuditTrail';
import ExportCenter from '@/pages/ExportCenter';

export default function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/emission-sources" element={<EmissionSources />} />
          <Route path="/factor-library" element={<FactorLibrary />} />
          <Route path="/calculation" element={<CalculationEngine />} />
          <Route path="/reports" element={<ReportCenter />} />
          <Route path="/audit" element={<AuditTrail />} />
          <Route path="/export" element={<ExportCenter />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}
