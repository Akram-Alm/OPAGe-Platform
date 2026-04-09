import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import RiskAssessment from './pages/RiskAssessment';

function App() {
    return (
        <BrowserRouter>
            <Sidebar />
            <Routes>
                <Route path="/" element={<Navigate to="/risk-assessment" />} />
                <Route path="/risk-assessment" element={<RiskAssessment />} />
                {/* Tu ajouteras les autres pages ici plus tard */}
            </Routes>
        </BrowserRouter>
    );
}

export default App;