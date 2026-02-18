import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Badge } from "../components/ui/Badge"
import { Button } from "../components/ui/Button"
import { ChevronRight, Filter } from "lucide-react"
import { useAuth } from "../store/AuthContext"
import { adminFetchJson } from "../lib/api"

const PROGRAM_FILTER_OPTIONS = [
    { value: "all", label: "All" },
    { value: "undergraduate", label: "Undergraduate" },
    { value: "postgraduate", label: "Postgraduate" },
    { value: "doctorate", label: "Doctorate" },
] as const

interface LeadRow {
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
    telecall_at?: string | null
    whatsapp_at?: string | null
    sms_at?: string | null
    email_at?: string | null
    assignedTo?: string | null
    assignedToId?: number | null
}

const TEMP_LEAD_PREFIX = "temp-"

function matchesProgramFilter(program: string | undefined, filter: string): boolean {
    if (filter === "all") return true
    if (!program || !program.trim()) return false
    const p = program.toLowerCase().trim()
    if (filter === "undergraduate") return p.includes("undergraduate") || p.includes("under") || p.includes("ug") || p.includes("b.tech") || p.includes("b.sc") || p.includes("bachelor") || p === "btech" || p === "bsc"
    if (filter === "postgraduate") return p.includes("postgraduate") || p.includes("post") || p.includes("pg") || p.includes("m.tech") || p.includes("m.sc") || p.includes("master") || p.includes("mba") || p === "mtech" || p === "msc"
    if (filter === "doctorate") return p.includes("phd") || p.includes("ph.d") || p.includes("doctorate")
    return true
}

export function Leads() {
    const navigate = useNavigate()
    useAuth()
    const [leads, setLeads] = useState<LeadRow[]>([])
    const [loading, setLoading] = useState(true)
    const [programFilter, setProgramFilter] = useState<string>("all")
    const [colFilters, setColFilters] = useState({
        name: "",
        email: "",
        mobile: "",
        campus: "",
        program: "",
        specialization: "",
    })
    const [showColumnFilterIcons, setShowColumnFilterIcons] = useState(false)
    const [openFilterColumn, setOpenFilterColumn] = useState<keyof typeof colFilters | null>(null)

    const filterableColumns: { key: keyof typeof colFilters; label: string; placeholder: string }[] = [
        { key: "name", label: "Applicant's Full Name (As Per SSC)", placeholder: "Filter name..." },
        { key: "email", label: "Email Address", placeholder: "Filter email..." },
        { key: "mobile", label: "Mobile Number", placeholder: "Filter mobile..." },
        { key: "campus", label: "Campus", placeholder: "Filter campus..." },
        { key: "program", label: "Program", placeholder: "Filter program..." },
        { key: "specialization", label: "Specialization", placeholder: "Filter spec..." },
    ]

    const loadLeads = () => {
        setLoading(true)
        adminFetchJson<LeadRow[]>("/api/admin/leads")
            .then((result) => {
                if (result.ok) setLeads(Array.isArray(result.data) ? result.data : [])
                else setLeads([])
            })
            .catch(() => setLeads([]))
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        let cancelled = false
        adminFetchJson<LeadRow[]>("/api/admin/leads")
            .then((result) => {
                if (cancelled) return
                if (result.ok) setLeads(Array.isArray(result.data) ? result.data : [])
                else setLeads([])
            })
            .catch(() => { if (!cancelled) setLeads([]) })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [])

    const filteredByProgram = leads.filter((l) => matchesProgramFilter(l.program, programFilter))
    const filteredLeads = filteredByProgram.filter((l) => {
        const n = (l.studentName ?? "").toLowerCase()
        const e = (l.email ?? "").toLowerCase()
        const m = String(l.pNumber ?? "").toLowerCase()
        const c = (l.campus ?? "").toLowerCase()
        const p = (l.program ?? "").toLowerCase()
        const s = (l.specialization ?? "").toLowerCase()
        const fn = colFilters.name.trim().toLowerCase()
        const fe = colFilters.email.trim().toLowerCase()
        const fm = colFilters.mobile.trim().toLowerCase()
        const fc = colFilters.campus.trim().toLowerCase()
        const fp = colFilters.program.trim().toLowerCase()
        const fs = colFilters.specialization.trim().toLowerCase()
        if (fn && !n.includes(fn)) return false
        if (fe && !e.includes(fe)) return false
        if (fm && !m.includes(fm)) return false
        if (fc && !c.includes(fc)) return false
        if (fp && !p.includes(fp)) return false
        if (fs && !s.includes(fs)) return false
        return true
    })

    const updateColFilter = (key: keyof typeof colFilters, value: string) => {
        setColFilters((prev) => ({ ...prev, [key]: value }))
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">All Leads</h1>
                    <p className="text-sm text-gray-500 mt-1">Data from leads table. Filter by program level.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button
                        type="button"
                        variant={showColumnFilterIcons ? "primary" : "outline"}
                        size="sm"
                        onClick={() => {
                            setShowColumnFilterIcons((v) => !v)
                            if (showColumnFilterIcons) setOpenFilterColumn(null)
                        }}
                        className="gap-1.5"
                    >
                        <Filter className="h-4 w-4" />
                        Column filters
                    </Button>
                    <div className="flex bg-white border border-gray-200 rounded-lg p-1">
                        {PROGRAM_FILTER_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => setProgramFilter(opt.value)}
                                className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wide rounded-md transition-all ${programFilter === opt.value ? "bg-gray-700 text-white shadow" : "text-gray-600 hover:bg-gray-100"}`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                    <Badge variant="outline" className="bg-gray-100 text-gray-700 border-gray-300 text-xs shrink-0">
                        {filteredLeads.length} shown
                    </Badge>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-gray-500">Loading leads...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-sm" style={{ borderCollapse: "separate", borderSpacing: "12px 4px" }}>
                            <colgroup>
                                <col className="w-14" />
                                <col className="w-[16%]" />
                                <col className="w-[16%]" />
                                <col className="w-[13%]" />
                                <col className="w-[12%]" />
                                <col className="w-[12%]" />
                                <col className="w-[13%]" />
                                <col className="w-24" />
                            </colgroup>
                            <thead className="bg-gray-50 border-b-2 border-gray-200">
                                <tr>
                                    <th className="py-3 px-4 text-center font-semibold text-gray-600">S.No</th>
                                    {filterableColumns.map(({ key, label, placeholder }) => (
                                        <th key={key} className="py-3 px-5 text-left font-semibold text-gray-600 align-top relative">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span>{label}</span>
                                                {showColumnFilterIcons && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setOpenFilterColumn((prev) => (prev === key ? null : key))}
                                                        className={`p-1 rounded border shrink-0 ${openFilterColumn === key ? "bg-gray-200 border-gray-400" : "bg-white border-gray-200 hover:bg-gray-100"}`}
                                                        title={`Filter by ${label}`}
                                                    >
                                                        <Filter className="h-3.5 w-3.5 text-gray-600" />
                                                    </button>
                                                )}
                                            </div>
                                            {openFilterColumn === key && (
                                                <>
                                                    <div className="absolute left-0 right-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-lg shadow-lg p-2 min-w-[180px]">
                                                        <input
                                                            type="text"
                                                            placeholder={placeholder}
                                                            value={colFilters[key]}
                                                            onChange={(e) => updateColFilter(key, e.target.value)}
                                                            onKeyDown={(e) => e.stopPropagation()}
                                                            onClick={(e) => e.stopPropagation()}
                                                            autoFocus
                                                            className="w-full rounded border border-gray-200 py-1.5 px-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-300"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setOpenFilterColumn(null)}
                                                            className="mt-2 w-full py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded"
                                                        >
                                                            Close
                                                        </button>
                                                    </div>
                                                    <div
                                                        className="fixed inset-0 z-10"
                                                        aria-hidden
                                                        onClick={() => setOpenFilterColumn(null)}
                                                    />
                                                </>
                                            )}
                                        </th>
                                    ))}
                                    <th className="py-3 px-5 text-right font-semibold text-gray-600">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredLeads.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-gray-500">
                                            {leads.length === 0 ? "No leads in the database." : "No leads match the current filters."}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLeads.map((lead, idx) => (
                                        <tr key={lead._id ?? lead.id ?? idx} className="hover:bg-gray-50/80 transition-colors">
                                            <td className="py-4 px-4 text-center text-gray-500 font-medium">{(idx + 1).toString().padStart(2, "0")}</td>
                                            <td className="py-4 px-5 text-left font-medium text-gray-900 truncate" title={lead.studentName || ""}>{lead.studentName || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 truncate" title={lead.email || ""}>{lead.email || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 whitespace-nowrap">+91 {lead.pNumber ?? "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 truncate">{lead.campus || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 truncate">{lead.program || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 truncate">{lead.specialization || "—"}</td>
                                            <td className="py-4 px-5 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => navigate(`/leads/${lead._id ?? lead.id}`)}
                                                    disabled={typeof lead._id === "string" && lead._id.startsWith(TEMP_LEAD_PREFIX)}
                                                    className="h-8 px-3 gap-1.5 text-gray-700 font-medium hover:bg-gray-100 rounded-lg text-xs"
                                                >
                                                    View <ChevronRight className="h-3.5 w-3.5" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}

