import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Toaster } from "sonner"
import { MasterGuard } from "./components/MasterGuard"
import { Login } from "./pages/Login"
import { Setup } from "./pages/Setup"
import { Dashboard } from "./pages/Dashboard"

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/setup" element={<Setup />} />
        <Route
          path="/dashboard/*"
          element={
            <MasterGuard>
              <Dashboard />
            </MasterGuard>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
