import { useState } from "react"
import { Link } from "react-router-dom"
import { Building2, Mail, Send, ChevronLeft } from "lucide-react"
import { Button } from "../components/ui/Button"
import { apiUrl } from "../lib/api"
import { toast } from "sonner"

export function RequestAccess() {
    const [organizationName, setOrganizationName] = useState("")
    const [officialEmail, setOfficialEmail] = useState("")
    const [loading, setLoading] = useState(false)
    const [submitted, setSubmitted] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await fetch(apiUrl("/api/admin/request-access"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    organization_name: organizationName.trim() || "Organization",
                    official_email: officialEmail.trim(),
                }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                toast.error(data.detail || "Request failed")
                return
            }
            setSubmitted(true)
            toast.success(data.message || "Request submitted successfully.")
        } catch {
            toast.error("Could not reach server")
        } finally {
            setLoading(false)
        }
    }

    if (submitted) {
        return (
            <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6">
                <div className="max-w-md w-full rounded-2xl bg-slate-900/80 border border-slate-800 p-8 text-center">
                    <h2 className="text-xl font-bold text-white mb-2">Request received</h2>
                    <p className="text-slate-400 text-sm mb-6">
                        Your organization has requested admin access. The CRM provider will review your request and send credentials to your official email once approved.
                    </p>
                    <Link to="/login" className="text-blue-400 hover:underline text-sm">Back to login</Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-md">
                <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-white text-xs font-bold uppercase tracking-widest mb-8">
                    <ChevronLeft className="h-4 w-4" /> Back to login
                </Link>
                <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8">
                    <h1 className="text-2xl font-bold text-white mb-2">Request CRM access</h1>
                    <p className="text-slate-500 text-sm mb-6">
                        Organizations that have purchased the CRM can request admin credentials using their official email. You will receive login details after approval.
                    </p>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Organization name</label>
                            <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                <input
                                    type="text"
                                    value={organizationName}
                                    onChange={(e) => setOrganizationName(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2.5 pl-10 pr-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Your institution name"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-400 mb-1">Official email address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                <input
                                    type="email"
                                    value={officialEmail}
                                    onChange={(e) => setOfficialEmail(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2.5 pl-10 pr-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="admin@yourinstitution.com"
                                    required
                                />
                            </div>
                        </div>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2"
                        >
                            <Send className="h-4 w-4" /> {loading ? "Submitting…" : "Submit request"}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    )
}
