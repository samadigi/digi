import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { MouseSpotlight } from './components/MouseSpotlight';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MemberMaterials } from './pages/member/MemberMaterials';
import { MemberMaterialDetail } from './pages/member/MemberMaterialDetail';
import { MemberTools } from './pages/member/MemberTools';
import { MemberTemplates } from './pages/member/MemberTemplates';
import { MemberTemplateDetail } from './pages/member/MemberTemplateDetail';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminMaterials } from './pages/admin/AdminMaterials';
import { AdminTools } from './pages/admin/AdminTools';
import { AdminTemplates } from './pages/admin/AdminTemplates';
import { AdminMembers } from './pages/admin/AdminMembers';
import { AdminSettings } from './pages/admin/AdminSettings';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MouseSpotlight />
        <BrowserRouter>
          <Routes>
            {/* Public Pre-Login & Unified Login */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Member Dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRole="member">
                  <MemberMaterials />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/materials/:id"
              element={
                <ProtectedRoute allowedRole="member">
                  <MemberMaterialDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/tools"
              element={
                <ProtectedRoute allowedRole="member">
                  <MemberTools />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/templates"
              element={
                <ProtectedRoute allowedRole="member">
                  <MemberTemplates />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/templates/:id"
              element={
                <ProtectedRoute allowedRole="member">
                  <MemberTemplateDetail />
                </ProtectedRoute>
              }
            />

            {/* Admin Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminOverview />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/materials"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminMaterials />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tools"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminTools />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/templates"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminTemplates />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/members"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminMembers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminSettings />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
