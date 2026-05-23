import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import TwoFactorPage from './pages/TwoFactorPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import MeetingsPage from './pages/MeetingsPage.jsx';
import MeetingRoomPage from './pages/MeetingRoomPage.jsx';
import DocumentsPage from './pages/DocumentsPage.jsx';
import DocumentViewerPage from './pages/DocumentViewerPage.jsx';
import PaymentsPage from './pages/PaymentsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function FullScreenSpinner() {
  return (
    <div className="min-h-screen grid place-items-center bg-ink-50">
      <div className="animate-spin h-10 w-10 border-[3px] border-brand-600 border-t-transparent rounded-full" />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/2fa" element={<TwoFactorPage />} />

      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/meetings" element={<MeetingsPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/documents/:id" element={<DocumentViewerPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* Video room is protected but uses its own full-screen layout (no sidebar) */}
      <Route
        path="/meetings/:id/room"
        element={<Protected><MeetingRoomPage /></Protected>}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
