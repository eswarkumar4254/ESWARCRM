import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { AdminLayout } from "./layouts/AdminLayout"
import { Dashboard } from "./pages/Dashboard"
import { Leads } from "./pages/Leads"
import { LeadDetails } from "./pages/LeadDetails"
import { Applications } from "./pages/Applications"
import { AllApplications } from "./pages/AllApplications"
import { Payments } from "./pages/Payments"
import { StudentUpload } from "./pages/StudentUpload"
import { LeadUpload } from "./pages/LeadUpload"
import { Counsellors } from "./pages/Counsellors"
import { AssignLeads } from "./pages/AssignLeads"
import { Analytics } from "./pages/Analytics"
import { FollowUps } from "./pages/FollowUps"
import { Coupons } from "./pages/Coupons"
import { Login } from "./pages/Login"
import { SuperAdminLogin } from "./pages/SuperAdminLogin"
import { CounsellorLogin } from "./pages/CounsellorLogin"
import { RequestAccess } from "./pages/RequestAccess"
import { AuthProvider, useAuth } from "./store/AuthContext"
import { AdminGuard } from "./components/guards/AdminGuard"
import { Toaster } from "sonner"

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/login/superadmin" element={<SuperAdminLogin />} />
          <Route path="/login/counsellor" element={<CounsellorLogin />} />
          <Route path="/request-access" element={<RequestAccess />} />

          <Route element={
            <AdminGuard>
              <AdminLayout />
            </AdminGuard>
          }>
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/leads/:id" element={<LeadDetails />} />
            <Route path="/all-applications" element={<AllApplications />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/coupons" element={<Coupons />} />
            <Route path="/upload" element={
              <AdminGuard requiredRole="SUPER_ADMIN">
                <StudentUpload />
              </AdminGuard>
            } />
            <Route path="/upload-leads" element={
              <AdminGuard requiredRole="SUPER_ADMIN">
                <LeadUpload />
              </AdminGuard>
            } />
            <Route path="/counsellors" element={
              <AdminGuard requiredRole="SUPER_ADMIN">
                <Counsellors />
              </AdminGuard>
            } />
            <Route path="/assign-leads" element={
              <AdminGuard requiredRole="SUPER_ADMIN">
                <AssignLeads />
              </AdminGuard>
            } />
            <Route path="/analytics" element={
              <AdminGuard requiredRole="SUPER_ADMIN">
                <Analytics />
              </AdminGuard>
            } />
            <Route path="/follow-ups" element={<FollowUps />} />

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
