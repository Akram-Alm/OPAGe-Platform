import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import RiskManagement from './pages/RiskManagement';
import RiskAssessment from './pages/RiskAssessment';
import Capacity from './pages/Capacity';
import ImpactSimulation from './pages/ImpactSimulation';
import Reports from './pages/Reports';

function App() {
  return (
    <BrowserRouter>
      <Sidebar />
      <Routes>
        <Route path="/"                 element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard"        element={<Dashboard />} />
        <Route path="/risk-management"  element={<RiskManagement />} />
        <Route path="/risk-assessment"  element={<RiskAssessment />} />
        <Route path="/capacity"         element={<Capacity />} />
        <Route path="/impact"           element={<ImpactSimulation />} />
        <Route path="/reports"          element={<Reports />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;