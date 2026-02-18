import { useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/Card"
import { useSteps } from "../store/StepContext"
import { useAuth } from "../contexts/AuthContext"
import { toast } from "sonner"
import { apiUrl } from "../lib/api"
import { sendOtp, verifyOtp } from "../services/otp"
import { recordPhase } from "../services/phase"

export function StudentLogin() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const { steps, completeLogin, setPaymentStatus, completeApplication, completeRegistration } = useSteps()
    const { login: authLogin } = useAuth()

    useEffect(() => {
        if (steps.application === "completed") {
            navigate("/dashboard", { replace: true })
        } else if (steps.login === "completed") {
            navigate("/application", { replace: true })
        }
    }, [steps, navigate])

    const [phone, setPhone] = useState(() => {
        const p = searchParams.get("phone") || ""
        return p.replace(/\D/g, "").slice(-10)
    })
    const [, setOtpSent] = useState(false)
    const [otp, setOtp] = useState("")
    const [verifying, setVerifying] = useState(false)
    const [showOtpModal, setShowOtpModal] = useState(false)
    const [resendCooldown, setResendCooldown] = useState(0)

    const phoneClean = phone.replace(/\D/g, "").slice(-10)
    const hasValidPhone = phoneClean.length === 10

    useEffect(() => {
        const verified = searchParams.get("verified") === "true";
        if (verified && phoneClean.length === 10) {
            handleVerifyAndLogin(true);
        }
    }, []);

    useEffect(() => {
        if (resendCooldown <= 0) return
        const t = setInterval(() => setResendCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000)
        return () => clearInterval(t)
    }, [resendCooldown])

    const handleSendOtp = async () => {
        if (!hasValidPhone) {
            toast.error("Enter a valid 10-digit mobile number")
            return
        }
        const res = await sendOtp("phone", phoneClean)
        if (!res.success) {
            toast.error(res.message)
            return
        }
        setOtpSent(true)
        setShowOtpModal(true)
        setOtp("")
        setResendCooldown(60)
        toast.info("OTP sent. Check your mobile.")
        // TESTING: To show demo hint, use: toast.info("OTP sent (demo: use 123456)")
    }

    const handleVerifyAndLogin = async (skipVerify = false) => {
        const code = skipVerify ? "" : otp.trim().replace(/\D/g, "").slice(0, 6)
        if (!skipVerify && !code) {
            toast.error("Enter OTP")
            return
        }
        setVerifying(true)
        try {
            if (!skipVerify) {
                const res = await verifyOtp("phone", phoneClean, code)
                if (!res.success) {
                    toast.error(res.message)
                    setVerifying(false)
                    return
                }
            }
            const q = `phone=${encodeURIComponent(phoneClean)}`
            const detailsRes = await fetch(apiUrl(`/api/register/details/?${q}`))
            const details = await detailsRes.json().catch(() => ({}))
            if (!detailsRes.ok || !details?.user) {
                toast.error(details?.message || details?.detail || "Registration not found. Please register first.")
                return
            }
            const leadUser = details.user
            const email = leadUser?.email?.trim() || ""
            const phone = leadUser?.phone ? String(leadUser.phone).replace(/\D/g, "").slice(-10) : phoneClean
            await recordPhase("login", email || undefined, phone || undefined)

            // Sync steps from backend status
            completeRegistration()
            completeLogin()
            // If payment is done in backend, update frontend
            if (leadUser.payment_status === "completed" || leadUser.application_status === "completed") {
                setPaymentStatus("success")
            }
            // If application is done in backend, update frontend
            if (leadUser.application_status === "completed") {
                completeApplication()
            }

            authLogin({
                name: leadUser?.name || "",
                email: email || undefined,
                phone: leadUser?.phone || phone,
                status: "logged_in",
            })
            toast.success("Login successful!")
            navigate("/application")
        } catch {
            toast.error("Verification failed")
        } finally {
            setVerifying(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <Card className="border-none shadow-2xl shadow-primary/10">
                    <CardHeader className="border-b border-slate-100">
                        <CardTitle className="text-2xl font-black text-slate-900">Student Login</CardTitle>
                        <CardDescription>Log in using your registered mobile number via OTP.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-6">


                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-slate-500">Mobile Number</label>
                            <div className="flex gap-2">
                                <div className="flex items-center px-3 bg-slate-100 rounded-xl text-slate-600 font-bold">+91</div>
                                <input
                                    type="tel"
                                    maxLength={10}
                                    placeholder="10-digit number"
                                    className="flex-1 rounded-xl border-2 border-slate-100 py-3 px-4 font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                                />
                            </div>
                        </div>

                        {!showOtpModal ? (
                            <Button
                                className="w-full h-12 rounded-xl font-black"
                                onClick={handleSendOtp}
                                disabled={!hasValidPhone}
                            >
                                Send OTP <ArrowRight className="h-4 w-4 ml-2" />
                            </Button>
                        ) : (
                            <div className="space-y-3 p-4 bg-primary/5 rounded-xl border border-primary/20">
                                <p className="text-sm font-bold text-slate-700">Enter OTP sent to +91 {phoneClean}</p>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        placeholder="Enter 6-digit OTP"
                                        className="flex-1 rounded-xl border-2 border-slate-200 py-3 px-4 font-mono text-lg font-bold text-center focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                    />
                                    <Button
                                        className="rounded-xl font-black px-6"
                                        onClick={() => handleVerifyAndLogin()}
                                        disabled={verifying || otp.length < 4}
                                    >
                                        {verifying ? "..." : "Verify & Login"}
                                    </Button>
                                </div>
                                <p className="text-[10px] text-slate-500">Enter the OTP sent to your mobile.</p>
                                {/* TESTING: Uncomment to show demo hint: <p className="text-[10px] text-slate-500">Demo: use 123456</p> */}
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <button type="button" className="text-xs text-primary font-bold" onClick={() => { setShowOtpModal(false); setOtp("") }}>
                                        Change number
                                    </button>
                                    <button
                                        type="button"
                                        disabled={resendCooldown > 0}
                                        onClick={() => handleSendOtp()}
                                        className="text-xs font-bold text-primary disabled:text-slate-400 disabled:cursor-not-allowed"
                                    >
                                        {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
                <p className="text-center mt-6">
                    <button type="button" className="text-sm text-slate-500 hover:text-primary font-bold" onClick={() => window.location.href = "http://localhost:5176"}>
                        ← Back to Registration
                    </button>
                    {/* 2025-05-18: Login help removed as password option is gone */}
                </p>
            </motion.div>
        </div>
    )
}
