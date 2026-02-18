import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import { ShieldCheck, Mail, ArrowRight, ChevronLeft, Lock, KeyRound } from "lucide-react"
import { Button } from "../components/ui/Button"
import { useAuth } from "../store/AuthContext"
import { toast } from "sonner"
import { motion } from "framer-motion"
import { apiUrl } from "../lib/api"



export function SuperAdminLogin() {
    const navigate = useNavigate()
    const { login } = useAuth()
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [accessKey, setAccessKey] = useState("")
    const [error, setError] = useState("")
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

    const useAccessKey = accessKey.trim().length > 0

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
                body: JSON.stringify({ user_type: "admin", type: "email", email: em }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                toast.error(data?.detail || "Failed")
                return
            }
            setForgotStep("otp")
            setForgotResendCooldown(60)
            toast.success(data?.message || "OTP sent to your email")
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
                    user_type: "admin",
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

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            if (useAccessKey) {
                await login({ access_key: accessKey.trim() })
            } else {
                await login({ email, password })
            }
            navigate("/dashboard")
        } catch (err) {
            setError(err instanceof Error ? err.message : "Invalid credentials or access key")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row relative font-sans text-slate-800">
            {/* Visual Column */}
            <div className="hidden lg:flex lg:w-1/2 bg-[#EEF2F7] relative items-center justify-center p-20 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute top-[10%] left-[10%] w-[60%] h-[60%] bg-blue-100/50 rounded-full blur-3xl opacity-60" />
                </div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative z-10 w-full max-w-lg space-y-8"
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white rounded-full shadow-sm mb-4">
                        <ShieldCheck className="text-blue-900 h-4 w-4" />
                        <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Secure Access</span>
                    </div>

                    <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                        Institutional <br />
                        <span className="text-blue-900">Administration</span> Control
                    </h2>
                    <p className="text-slate-500 text-lg leading-relaxed">
                        Manage your organization's admissions, financial reports, and user configurations from a central secure dashboard.
                    </p>

                    <div className="pt-8 border-t border-slate-200/60 flex flex-col gap-4">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-900 font-bold text-xs">1</div>
                            <span className="text-sm font-medium text-slate-600">Financial Oversight & Reporting</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-900 font-bold text-xs">2</div>
                            <span className="text-sm font-medium text-slate-600">User Role Management</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-900 font-bold text-xs">3</div>
                            <span className="text-sm font-medium text-slate-600">System Configuration</span>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Login Column */}
            <div className="flex-1 flex flex-col items-center justify-center px-6 sm:px-12 py-12 bg-white lg:shadow-[-20px_0_40px_rgba(0,0,0,0.02)] z-20">
                <div className="w-full max-w-sm">
                    <Link to="/login" className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-900 transition-colors text-xs font-bold uppercase tracking-widest mb-12 group">
                        <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                        Back to Portal Selection
                    </Link>

                    <div className="mb-10">
                        <div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6 text-blue-900">
                            <ShieldCheck className="h-6 w-6" />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-3">Super Admin Login</h1>
                        <p className="text-slate-500">Enter your secure credentials to manage the system.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-700 ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-900 transition-colors" />
                                <input
                                    type="email"
                                    placeholder="admin@leadsense.io"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-sm font-medium text-slate-900 focus:border-blue-900 focus:bg-white focus:ring-1 focus:ring-blue-900 outline-none transition-all placeholder:text-slate-400"
                                    required={!useAccessKey}
                                    disabled={useAccessKey}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-xs font-semibold text-slate-700">Password</label>
                                <button type="button" className="text-xs font-medium text-blue-700 hover:text-blue-900" onClick={() => setShowForgot(true)}>Forgot Password?</button>
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-900 transition-colors" />
                                <input
                                    type="password"
                                    placeholder="••••••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-sm font-medium text-slate-900 focus:border-blue-900 focus:bg-white focus:ring-1 focus:ring-blue-900 outline-none transition-all placeholder:text-slate-400"
                                    required={!useAccessKey}
                                    disabled={useAccessKey}
                                />
                            </div>
                        </div>

                        <div className="relative py-2">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t border-slate-100" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase tracking-wider">
                                <span className="bg-white px-2 text-slate-400 font-medium">Or Access via Key</span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-slate-700 ml-1">Access Key (Provider Token)</label>
                            <div className="relative group">
                                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-blue-900 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Paste your secure access token"
                                    value={accessKey}
                                    onChange={(e) => setAccessKey(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-11 pr-4 text-sm font-medium text-slate-900 focus:border-blue-900 focus:bg-white focus:ring-1 focus:ring-blue-900 outline-none transition-all placeholder:text-slate-400"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-start gap-2">
                                <span className="font-bold">Error:</span> {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full h-12 bg-blue-900 hover:bg-blue-800 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-900/10 transition-all flex items-center justify-center gap-2 group"
                            isLoading={loading}
                        >
                            Access Dashboard <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </form>

                    <div className="mt-12 text-center border-t border-slate-100 pt-6">
                        <p className="text-xs text-slate-400 font-medium">© 2026 LeadSense Educational CRM</p>
                    </div>

                    {showForgot && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={() => !forgotSubmitting && setShowForgot(false)}>
                            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
                                <h3 className="text-lg font-bold text-slate-900 mb-2">Reset Password</h3>
                                <p className="text-slate-500 text-sm mb-6">Verify your email to securely reset your administrative password.</p>
                                {forgotStep === "email" ? (
                                    <>
                                        <div className="mb-4">
                                            <label className="text-xs font-bold text-slate-700 mb-1 block">Registered Email</label>
                                            <input type="email" placeholder="admin@example.com" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:border-blue-900 outline-none" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
                                        </div>
                                        <div className="flex gap-3">
                                            <Button variant="ghost" className="flex-1 text-slate-600 hover:bg-slate-50" onClick={() => setShowForgot(false)} disabled={forgotSubmitting}>Cancel</Button>
                                            <Button className="flex-1 bg-blue-900 hover:bg-blue-800 text-white" onClick={handleForgotRequest} disabled={forgotSubmitting || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())}>{forgotSubmitting ? "Sending..." : "Send OTP Code"}</Button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-xs text-slate-500 mb-3 bg-blue-50 p-2 rounded text-center">OTP sent to <span className="font-semibold text-blue-900">{forgotEmail}</span>.</p>
                                        <div className="space-y-3 mb-6">
                                            <input type="text" inputMode="numeric" maxLength={6} placeholder="Enter 6-digit OTP" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-center font-mono text-lg tracking-widest focus:border-blue-900 outline-none" value={forgotOtp} onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                                            <input type="password" placeholder="New Valid Password (min 8 chars)" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:border-blue-900 outline-none" value={forgotNewPwd} onChange={(e) => setForgotNewPwd(e.target.value)} />
                                            <input type="password" placeholder="Confirm New Password" className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 text-sm focus:border-blue-900 outline-none" value={forgotConfirmPwd} onChange={(e) => setForgotConfirmPwd(e.target.value)} />
                                        </div>

                                        <div className="flex justify-between items-center mb-6">
                                            <button type="button" className="text-xs text-slate-500 hover:text-slate-800" onClick={() => setForgotStep("email")}>Change Email</button>
                                            <button type="button" className="text-xs text-blue-700 font-semibold disabled:opacity-50" disabled={forgotResendCooldown > 0} onClick={() => { handleForgotRequest(); setForgotResendCooldown(60) }}>{forgotResendCooldown > 0 ? `Resend in ${forgotResendCooldown}s` : "Resend OTP"}</button>
                                        </div>

                                        <div className="flex gap-3">
                                            <Button variant="ghost" className="flex-1 text-slate-600 hover:bg-slate-50" onClick={() => setShowForgot(false)} disabled={forgotSubmitting}>Cancel</Button>
                                            <Button className="flex-1 bg-blue-900 hover:bg-blue-800 text-white" onClick={handleForgotReset} disabled={forgotSubmitting || forgotOtp.length < 4 || forgotNewPwd.length < 8 || forgotNewPwd !== forgotConfirmPwd}>{forgotSubmitting ? "Resetting..." : "Reset Password"}</Button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
