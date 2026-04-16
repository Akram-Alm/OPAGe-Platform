import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import RiskManagement from './pages/RiskManagement';
import RiskAssessment from './pages/RiskAssessment';

function App() {
  return (
    <BrowserRouter>
      <Sidebar />
      <Routes>
        <Route path="/"                 element={<Navigate to="/risk-management" />} />
        <Route path="/risk-management"  element={<RiskManagement />} />
        <Route path="/risk-assessment"  element={<RiskAssessment />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;