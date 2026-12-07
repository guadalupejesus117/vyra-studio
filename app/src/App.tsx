import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { RequireAuth, RequireProfile } from './components/Guards'
import { DashboardShell } from './components/DashboardShell'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { VerifyEmailPage } from './pages/VerifyEmailPage'
import { UpdatePasswordPage } from './pages/UpdatePasswordPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { HomePage } from './pages/HomePage'
import { ProfilePage } from './pages/ProfilePage'
import { ToolsPage } from './pages/ToolsPage'
import { MembershipsPage } from './pages/MembershipsPage'
import { CommunityPage } from './pages/CommunityPage'
import { SettingsPage } from './pages/SettingsPage'
import { SecurityPage } from './pages/SecurityPage'

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/update-password" element={<UpdatePasswordPage />} />

          <Route element={<RequireAuth />}>
            <Route path="/onboarding" element={<OnboardingPage />} />

            <Route element={<RequireProfile />}>
              <Route element={<DashboardShell />}>
                <Route path="/inicio" element={<HomePage />} />
                <Route path="/perfil" element={<ProfilePage />} />
                <Route path="/herramientas" element={<ToolsPage />} />
                <Route path="/membresias" element={<MembershipsPage />} />
                <Route path="/comunidad" element={<CommunityPage />} />
                <Route path="/configuracion" element={<SettingsPage />} />
                <Route path="/seguridad" element={<SecurityPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/inicio" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}
