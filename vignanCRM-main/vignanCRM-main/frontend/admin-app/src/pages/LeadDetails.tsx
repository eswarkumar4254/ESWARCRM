import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
    ArrowLeft,
    Mail,
    Phone,
    MessageSquare,
    History,
    Award,
    PhoneCall,
    MessageCircle,
    FileDown
} from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { adminFetch } from "../lib/api"
import { downloadApplicationPdf } from "../lib/downloadApplicationPdf"
import { toast } from "sonner"

interface LeadDetail {
    _id?: string
    id?: number
    studentName?: string
    pNumber?: number
    email?: string
    program?: string
    specialization?: string
    campus?: string
    applicationStatus?: string
    callStatus?: string
    leadType?: string
    paymentStatus?: string
    couponUsed?: string
    discountApplied?: number
    telecall_at?: string | null
    whatsapp_at?: string | null
    sms_at?: string | null
    email_at?: string | null
}

type ContactChannel = "telecall" | "whatsapp" | "sms" | "email"

export function LeadDetails() {
    const navigate = useNavigate()
    const { id } = useParams<{ id: string }>()
    const [lead, setLead] = useState<LeadDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [contactRecording, setContactRecording] = useState<ContactChannel | null>(null)
    const [pdfDownloading, setPdfDownloading] = useState(false)

    const handleDownloadPdf = async () => {
        if (!id) return
        setPdfDownloading(true)
        try {
            const res = await adminFetch(`/api/admin/application-details/?lead_id=${encodeURIComponent(id)}`)
            if (!res.ok) {
                toast.error("Failed to load application details")
                return
            }
            const data = await res.json()
            downloadApplicationPdf(data.lead || { ...lead, studentName: lead?.studentName, email: lead?.email, phone: lead?.pNumber != null ? String(lead.pNumber) : "" }, data.personal || null)
            toast.success("PDF downloaded")
        } catch {
            toast.error("Failed to download PDF")
        } finally {
            setPdfDownloading(false)
        }
    }

    const loadLead = () => {
        if (!id) return
        adminFetch(`/getlead/${id}`)
            .then((res) => res.json())
            .then((data) => { if (!data?.error) setLead(data); else setLead(null) })
            .catch(() => setLead(null))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        if (!id) return
        setLoading(true)
        let cancelled = false
        adminFetch(`/getlead/${id}`)
            .then((res) => res.json())
            .then((data) => {
                if (!cancelled && !data?.error) setLead(data)
                else if (!cancelled) setLead(null)
            })
            .catch(() => { if (!cancelled) setLead(null) })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [id])

    const recordContact = async (channel: ContactChannel) => {
        if (!id) return
        setContactRecording(channel)
        try {
            const res = await adminFetch(`/api/leads/${id}/contact`, {
                method: "PATCH",
                body: JSON.stringify({ channel }),
            })
            if (res.ok) loadLead()
        } finally {
            setContactRecording(null)
        }
    }

    if (loading) return <div className="p-8 text-center text-muted-foreground">Loading...</div>
    if (!lead) return (
        <div className="space-y-6">
            <Button variant="ghost" className="gap-2 -ml-2" onClick={() => navigate(-1)}><ArrowLeft className="h-4 w-4" /> Back to Leads</Button>
            <p className="text-muted-foreground">Lead not found.</p>
        </div>
    )

    const name = lead.studentName || "—"
    const initials = name.slice(0, 2).toUpperCase()

    return (
        <div className="space-y-6">
            <Button variant="ghost" className="gap-2 -ml-2 text-muted-foreground hover:text-primary" onClick={() => navigate(-1)}>
                <ArrowLeft className="h-4 w-4" /> Back to Leads
            </Button>

            <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1 space-y-6">
                    <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Award className="h-32 w-32" />
                        </div>
                        <CardContent className="p-8">
                            <div className="flex items-start justify-between">
                                <div className="flex gap-6">
                                    <div className="h-24 w-24 rounded-2xl bg-white/10 backdrop-blur-xl flex items-center justify-center text-4xl font-black border border-white/20">
                                        {initials}
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-bold">{name}</h2>
                                        <p className="text-slate-400 mt-1 uppercase tracking-widest text-xs font-bold">Lead • {lead.leadType ?? "—"}</p>
                                        <div className="flex gap-4 mt-4">
                                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                                <Mail className="h-4 w-4 text-accent" /> {lead.email || "—"}
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-slate-300">
                                                <Phone className="h-4 w-4 text-accent" /> +91 {lead.pNumber ?? "—"}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right space-y-2">
                                    <div className="flex flex-wrap gap-2 justify-end">
                                        <Badge
                                            variant={lead.paymentStatus === "completed" ? "success" : lead.paymentStatus === "failed" ? "destructive" : "outline"}
                                            className="font-bold"
                                        >
                                            Payment: {lead.paymentStatus ?? "pending"}
                                        </Badge>
                                        <Badge variant="outline" className="font-bold">
                                            Application: {lead.applicationStatus ?? "pending"}
                                        </Badge>
                                    </div>
                                    <p className="mt-2 text-sm font-bold text-slate-400 uppercase">Program</p>
                                    <p className="text-lg font-black text-accent">{lead.program ?? "—"} {lead.specialization ? `• ${lead.specialization}` : ""}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b">
                            <CardTitle className="text-lg font-bold">Lead info</CardTitle>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    title="Download application (PDF)"
                                    onClick={handleDownloadPdf}
                                    disabled={pdfDownloading}
                                    className="p-2 rounded-lg text-slate-500 hover:bg-primary/10 hover:text-primary transition-colors disabled:opacity-50"
                                >
                                    <FileDown className="h-5 w-5" />
                                </button>
                                <Badge variant="outline">Campus: {lead.campus || "—"}</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6 text-sm text-slate-600">
                            <p><span className="font-bold text-slate-800">Program:</span> {lead.program || "—"}</p>
                            <p className="mt-2"><span className="font-bold text-slate-800">Specialization:</span> {lead.specialization || "—"}</p>
                            {lead.couponUsed && (
                                <p className="mt-2"><span className="font-bold text-slate-800">Coupon applied:</span> {lead.couponUsed}
                                    {lead.discountApplied != null && lead.discountApplied > 0 && (
                                        <span className="text-emerald-600 ml-1">(₹{Number(lead.discountApplied).toFixed(0)} discount)</span>
                                    )}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2 border-b">
                            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <MessageSquare className="h-4 w-4" /> Communicate (follow-up)
                            </CardTitle>
                            <p className="text-xs text-muted-foreground mt-1">Click an icon to record contact and open the channel. Ready for WhatsApp / Email / SMS / Calling APIs.</p>
                        </CardHeader>
                        <CardContent className="p-4">
                            <div className="flex flex-wrap items-center gap-3">
                                {([
                                    { channel: "telecall" as const, label: "Telecall", icon: PhoneCall, key: "telecall_at" },
                                    { channel: "whatsapp" as const, label: "WhatsApp", icon: MessageSquare, key: "whatsapp_at" },
                                    { channel: "sms" as const, label: "SMS", icon: MessageCircle, key: "sms_at" },
                                    { channel: "email" as const, label: "Email", icon: Mail, key: "email_at" },
                                ]).map(({ channel, label, icon: Icon, key: timeKey }) => {
                                    const lastAt = lead[timeKey as keyof LeadDetail] as string | null | undefined
                                    const phone = lead.pNumber != null ? String(lead.pNumber).replace(/\D/g, "").slice(-10) : ""
                                    const email = lead.email || ""
                                    return (
                                        <div key={channel} className="flex flex-col items-center gap-1">
                                            <button
                                                type="button"
                                                title={lastAt ? `${label} · Last: ${new Date(lastAt).toLocaleString()}` : label}
                                                disabled={contactRecording === channel}
                                                onClick={async () => {
                                                    await recordContact(channel)
                                                    if (channel === "telecall" && phone) window.open(`tel:+91${phone}`, "_blank")
                                                    else if (channel === "whatsapp" && phone) window.open(`https://wa.me/91${phone}`, "_blank")
                                                    else if (channel === "sms" && phone) window.open(`sms:+91${phone}`, "_blank")
                                                    else if (channel === "email" && email) window.open(`mailto:${email}`, "_blank")
                                                }}
                                                className="flex flex-col items-center gap-1 p-3 rounded-xl border border-slate-200 hover:border-primary/30 hover:bg-primary/5 transition-all disabled:opacity-50 min-w-[72px]"
                                            >
                                                <Icon className="h-5 w-5 text-slate-600" />
                                                <span className="text-[10px] font-bold text-slate-600">{label}</span>
                                                {contactRecording === channel && <span className="text-[10px] text-primary">...</span>}
                                                {lastAt && <span className="text-[9px] text-slate-400">{new Date(lastAt).toLocaleDateString()}</span>}
                                            </button>
                                        </div>
                                    )
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="w-full md:w-80 space-y-6">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <History className="h-4 w-4" /> Activity Timeline
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:w-0.5 before:bg-slate-100">
                                {[
                                    { time: "2h ago", event: "Assigned 5 new Engineering leads" },
                                    { time: "5h ago", event: "Marked Payment Success for Rahul D." },
                                    { time: "Yesterday", event: "Sent follow-up email to Priya V." },
                                    { time: "2 days ago", event: "Joined as Lead Counsellor" },
                                ].map((item, idx) => (
                                    <div key={idx} className="relative pl-6">
                                        <div className="absolute left-0 top-1.5 h-4 w-4 rounded-full border-2 border-white bg-primary shadow-sm" />
                                        <p className="text-xs text-muted-foreground">{item.time}</p>
                                        <p className="text-sm font-bold text-slate-800">{item.event}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                <MessageSquare className="h-4 w-4" /> Counsellor Notes
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <textarea
                                className="w-full min-h-[100px] p-3 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none transition-all focus:ring-2 focus:ring-primary/10"
                                placeholder="Type follow-up notes here..."
                            />
                            <Button variant="primary" size="sm" className="w-full mt-2">Save Note</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
