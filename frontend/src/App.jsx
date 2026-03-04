import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HealthVault from './pages/HealthVault';
import SymptomChecker from './pages/SymptomChecker';
import HospitalFinder from './pages/HospitalFinder';
import PrescriptionReader from './pages/PrescriptionReader';
import MedicationReminder from './pages/MedicationReminder';
import Teleconsultation from './pages/Teleconsultation';
import Chatbot from './pages/Chatbot';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/vault" replace />} />
          <Route path="vault" element={<HealthVault />} />
          <Route path="symptoms" element={<SymptomChecker />} />
          <Route path="hospitals" element={<HospitalFinder />} />
          <Route path="ocr" element={<PrescriptionReader />} />
          <Route path="reminders" element={<MedicationReminder />} />
          <Route path="tele" element={<Teleconsultation />} />
          <Route path="chatbot" element={<Chatbot />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
