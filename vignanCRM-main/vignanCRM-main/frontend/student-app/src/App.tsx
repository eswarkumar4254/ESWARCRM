import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { StudentLogin } from "./pages/StudentLogin"
import { Registration } from "./pages/Registration"
import StudentDashboard from "./pages/StudentDashboard"
import ApplicationForm from "./pages/ApplicationForm"
import StudentProfile from "./pages/StudentProfile"
import Messages from "./pages/Messages"
import { StudentLayout } from "./layouts/StudentLayout"
import { StepProvider } from "./store/StepContext"
import { RouteGuard } from "./components/guards/RouteGuard"
import { Toaster } from "sonner"
import { AuthProvider, useAuth } from "./contexts/AuthContext"
import { SnackbarProvider } from "./contexts/SnackbarContext"

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <SnackbarProvider>
          <StepProvider>
            <Toaster position="top-right" richColors />
            <Routes>
              {/* Public - registration (landing flow) and login */}
              <Route path="/register" element={<Registration />} />
              <Route path="/login" element={<StudentLogin />} />

              {/* Protected Area with Main Layout */}
              <Route element={<StudentLayout />}>

                <Route path="/application" element={
                  <RouteGuard>
                    <ApplicationForm onSubmit={() => { }} />
                  </RouteGuard>
                } />

                <Route path="/dashboard" element={
                  <RequireAuth>
                    <StudentDashboard />
                  </RequireAuth>
                } />
                <Route path="/profile" element={
                  <RequireAuth>
                    <StudentProfile />
                  </RequireAuth>
                } />
                <Route path="/messages" element={
                  <RequireAuth>
                    <Messages />
                  </RequireAuth>
                } />
              </Route>

              {/* Root Redirect - go to login (registration is on landing page) */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </StepProvider>
        </SnackbarProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
