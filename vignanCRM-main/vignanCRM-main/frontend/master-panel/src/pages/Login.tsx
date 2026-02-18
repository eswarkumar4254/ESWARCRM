import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Lock, Mail, LogIn } from "lucide-react"
import { toast } from "sonner"
import { apiUrl, setToken } from "../lib/api"

const DEMO_OTP = "123456"

export function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotStep, setForgotStep] = useState<"email" | "otp">("email")
  const [forgotEmail, setForgotEmail] = useState("")
  const [forgotOtp, setForgotOtp] = useState("")
  const [forgotNewPwd, setForgotNewPwd] = useState("")
  const [forgotConfirmPwd, setForgotConfirmPwd] = useState("")
  const [forgotSubmitting, setForgotSubmitting] = useState(false)
  const [forgotResendCooldown, setForgotResendCooldown] = useState(0)

  useEffect(() => {
    if (forgotResendCooldown <= 0) return
    const t = setInterval(() => setForgotResendCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000)
    return () => clearInterval(t)
  }, [forgotResendCooldown])

  const handleForgotRequest = async () => {
    const em = forgotEmail.trim()
    if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
      toast.error("Enter a valid email")
      return
    }
    setForgotSubmitting(true)
    try {
      const res = await fetch(apiUrl("/api/auth/forgot-password/request"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_type: "master", type: "email", email: em }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data?.detail || "Failed")
        return
      }
      setForgotStep("otp")
      setForgotResendCooldown(60)
      toast.success(data?.message || "OTP sent. Demo: " + DEMO_OTP)
    } finally {
      setForgotSubmitting(false)
    }
  }

  const handleForgotReset = async () => {
    const em = forgotEmail.trim()
    if (!forgotOtp.trim() || forgotNewPwd.length < 8 || forgotNewPwd !== forgotConfirmPwd) {
      toast.error("Enter OTP, new password (8+ chars), and confirm")
      return
    }
    setForgotSubmitting(true)
    try {
      const res = await fetch(apiUrl("/api/auth/forgot-password/reset"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_type: "master",
          type: "email",
          email: em,
          code: forgotOtp.trim().replace(/\D/g, "").slice(0, 6),
          new_password: forgotNewPwd,
          confirm_password: forgotConfirmPwd,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data?.detail || "Failed")
        return
      }
      toast.success("Password changed successfully. You can now login.")
      setShowForgot(false)
      setForgotStep("email")
      setForgotOtp("")
      setForgotNewPwd("")
      setForgotConfirmPwd("")
    } finally {
      setForgotSubmitting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(apiUrl("/api/master/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.detail || "Invalid email or password")
        return
      }
      setToken(data.access_token)
      toast.success("Signed in")
      navigate("/dashboard", { replace: true })
    } catch {
      toast.error("Could not reach server")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">CRM Master Panel</h1>
          <p className="text-slate-500 text-sm mt-1">Owner login only</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl bg-slate-900/80 border border-slate-800 p-6">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="you@company.com"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="••••••••"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Signing in…" : "Sign in"}
          </button>
          <p className="text-center text-sm text-slate-500 mt-2">
            <button type="button" className="text-blue-400 hover:underline" onClick={() => setShowForgot(true)}>Forgot password?</button>
          </p>
        </form>
        <p className="text-center text-sm text-slate-500">
          First time? <Link to="/setup" className="text-blue-400 hover:underline">Create master account</Link>
        </p>

        {showForgot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => !forgotSubmitting && setShowForgot(false)}>
            <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-white mb-2">Forgot password</h3>
              <p className="text-slate-400 text-sm mb-4">Verify your master email with OTP, then set a new password.</p>
              {forgotStep === "email" ? (
                <>
                  <input type="email" placeholder="Master email" className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white mb-4" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
                  <div className="flex gap-2">
                    <button type="button" className="flex-1 py-2 rounded-lg text-slate-400 hover:bg-slate-800" onClick={() => setShowForgot(false)} disabled={forgotSubmitting}>Cancel</button>
                    <button type="button" className="flex-1 py-2 rounded-lg bg-blue-600 text-white font-medium" onClick={handleForgotRequest} disabled={forgotSubmitting || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())}>{forgotSubmitting ? "..." : "Send OTP"}</button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs text-slate-500 mb-2">OTP sent to {forgotEmail}. Demo: {DEMO_OTP}</p>
                  <input type="text" inputMode="numeric" maxLength={6} placeholder="OTP" className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white mb-3 text-center font-mono" value={forgotOtp} onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                  <input type="password" placeholder="New password (min 8)" className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white mb-3" value={forgotNewPwd} onChange={(e) => setForgotNewPwd(e.target.value)} />
                  <input type="password" placeholder="Confirm password" className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white mb-3" value={forgotConfirmPwd} onChange={(e) => setForgotConfirmPwd(e.target.value)} />
                  <div className="flex gap-2 mt-2">
                    <button type="button" className="text-xs text-blue-400" onClick={() => setForgotStep("email")}>Back</button>
                    <button type="button" className="text-xs text-blue-400 disabled:opacity-50" disabled={forgotResendCooldown > 0} onClick={() => { handleForgotRequest(); setForgotResendCooldown(60) }}>{forgotResendCooldown > 0 ? `Resend ${forgotResendCooldown}s` : "Resend OTP"}</button>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button type="button" className="flex-1 py-2 rounded-lg text-slate-400 hover:bg-slate-800" onClick={() => setForgotStep("email")} disabled={forgotSubmitting}>Back</button>
                    <button type="button" className="flex-1 py-2 rounded-lg bg-blue-600 text-white font-medium" onClick={handleForgotReset} disabled={forgotSubmitting || forgotOtp.length < 4 || forgotNewPwd.length < 8 || forgotNewPwd !== forgotConfirmPwd}>{forgotSubmitting ? "..." : "Change password"}</button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
