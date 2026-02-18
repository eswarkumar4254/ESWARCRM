import { useState, useEffect } from "react"
import { Badge } from "../components/ui/Badge"
import { Button } from "../components/ui/Button"
import { Card, CardContent } from "../components/ui/Card"
import { Filter, CreditCard, CheckCircle2, XCircle, Clock } from "lucide-react"
import { useAuth } from "../store/AuthContext"
import { adminFetchJson } from "../lib/api"
import { toast } from "sonner"
import { cn } from "../lib/utils"

interface PaymentApplicationRow {
    id: number
    transaction_id: string
    studentName: string
    phoneNumber: string
    method: string
    date: string | null
    status: string
    amount?: number | null
}

/** Shape from /api/admin/payments (legacy) when payment-applications returns 404 */
interface LegacyPaymentRow {
    id?: number
    _id?: string
    txid?: string
    amount?: number
    first_name?: string
    lastName?: string
    firstName?: string
    last_name?: string
    email?: string
    phone?: string
    pNumber?: number
    created_at?: string | null
}

function formatDate(s: string | null | undefined): string {
    if (!s) return "—"
    try {
        const d = new Date(s)
        return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    } catch {
        return s
    }
}

export function Payments() {
    useAuth()
    const [rows, setRows] = useState<PaymentApplicationRow[]>([])
    const [loading, setLoading] = useState(true)
    const [colFilters, setColFilters] = useState({
        transaction_id: "",
        studentName: "",
        phoneNumber: "",
        method: "",
        date: "",
        status: "",
    })
    const [showColumnFilterIcons, setShowColumnFilterIcons] = useState(false)
    const [openFilterColumn, setOpenFilterColumn] = useState<keyof typeof colFilters | null>(null)
    const [activeStatusFilter, setActiveStatusFilter] = useState<"All" | "Completed" | "Failed" | "Pending">("All")

    const filterableColumns: { key: keyof typeof colFilters; label: string; placeholder: string }[] = [
        { key: "transaction_id", label: "Transaction ID", placeholder: "Filter transaction..." },
        { key: "studentName", label: "Student Name", placeholder: "Filter name..." },
        { key: "phoneNumber", label: "Phone Number", placeholder: "Filter phone..." },
        { key: "method", label: "Method", placeholder: "Filter method..." },
        { key: "date", label: "Date", placeholder: "Filter date..." },
        { key: "status", label: "Status", placeholder: "Filter status..." },
    ]

    useEffect(() => {
        let cancelled = false
        adminFetchJson<PaymentApplicationRow[]>("/api/admin/payment-applications")
            .then(async (result) => {
                if (cancelled) return
                if (result.ok) {
                    setRows(Array.isArray(result.data) ? result.data : [])
                    return
                }
                if (result.status === 404) {
                    toast.info("Using legacy payments API. Restart backend to use payment_applications.")
                    const legacy = await adminFetchJson<LegacyPaymentRow[]>("/api/admin/payments")
                    if (cancelled) return
                    if (legacy.ok && Array.isArray(legacy.data)) {
                        setRows(
                            legacy.data.map((p, i) => ({
                                id: p.id ?? i,
                                transaction_id: p.txid ?? p._id ?? String(p.id ?? i),
                                studentName: [p.first_name ?? p.firstName, p.last_name ?? p.lastName].filter(Boolean).join(" ") || p.email || "—",
                                phoneNumber: String(p.phone ?? p.pNumber ?? ""),
                                method: "Gateway",
                                date: p.created_at ?? null,
                                status: "completed",
                                amount: p.amount ?? undefined,
                            }))
                        )
                    } else setRows([])
                    return
                }
                setRows([])
                toast.error(result.status === 401 ? "Please log in again." : result.error || "Failed to load payments.")
            })
            .catch(() => {
                if (!cancelled) {
                    setRows([])
                    toast.error("Failed to load payments.")
                }
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [])

    const filteredByStatus = rows.filter((r) => {
        if (activeStatusFilter === "All") return true
        const st = (r.status ?? "").toLowerCase()
        if (activeStatusFilter === "Completed") return st === "completed"
        if (activeStatusFilter === "Failed") return st === "failed"
        if (activeStatusFilter === "Pending") return st !== "completed" && st !== "failed"
        return true
    })
    const filteredRows = filteredByStatus.filter((r) => {
        const tid = (r.transaction_id ?? "").toLowerCase()
        const sn = (r.studentName ?? "").toLowerCase()
        const ph = String(r.phoneNumber ?? "").toLowerCase()
        const m = (r.method ?? "").toLowerCase()
        const d = formatDate(r.date).toLowerCase()
        const st = (r.status ?? "").toLowerCase()
        const fTid = colFilters.transaction_id.trim().toLowerCase()
        const fSn = colFilters.studentName.trim().toLowerCase()
        const fPh = colFilters.phoneNumber.trim().toLowerCase()
        const fM = colFilters.method.trim().toLowerCase()
        const fD = colFilters.date.trim().toLowerCase()
        const fSt = colFilters.status.trim().toLowerCase()
        if (fTid && !tid.includes(fTid)) return false
        if (fSn && !sn.includes(fSn)) return false
        if (fPh && !ph.includes(fPh)) return false
        if (fM && !m.includes(fM)) return false
        if (fD && !d.includes(fD)) return false
        if (fSt && !st.includes(fSt)) return false
        return true
    })

    const completedRows = rows.filter((r) => (r.status ?? "").toLowerCase() === "completed")
    const failedRows = rows.filter((r) => (r.status ?? "").toLowerCase() === "failed")
    const pendingRows = rows.filter((r) => {
        const st = (r.status ?? "").toLowerCase()
        return st !== "completed" && st !== "failed"
    })
    const totalRevenue = completedRows.reduce((sum, r) => sum + (r.amount ?? 0), 0)

    const updateColFilter = (key: keyof typeof colFilters, value: string) => {
        setColFilters((prev) => ({ ...prev, [key]: value }))
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Payments Dashboard</h1>
                    <p className="text-sm text-gray-500 mt-1">Data from payment_applications. Filter by column.</p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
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
                    <Badge variant="outline" className="bg-gray-100 text-gray-700 border-gray-300 text-xs shrink-0">
                        {filteredRows.length} shown
                    </Badge>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: "Total Revenue", value: `₹ ${totalRevenue.toLocaleString("en-IN")}`, icon: CreditCard, color: "text-gray-700 bg-gray-100", filter: "All" as const },
                    { label: "Completed", value: completedRows.length, icon: CheckCircle2, color: "text-gray-700 bg-gray-100", filter: "Completed" as const },
                    { label: "Failed", value: failedRows.length, icon: XCircle, color: "text-gray-600 bg-gray-200", filter: "Failed" as const },
                    { label: "Pending", value: pendingRows.length, icon: Clock, color: "text-gray-600 bg-gray-200", filter: "Pending" as const },
                ].map((stat) => (
                    <Card
                        key={stat.label}
                        className={cn(
                            "cursor-pointer border-2 transition-all duration-200",
                            activeStatusFilter === stat.filter ? "border-gray-400 bg-gray-50" : "border-gray-200 hover:bg-gray-50/50"
                        )}
                        onClick={() => setActiveStatusFilter(stat.filter)}
                    >
                        <CardContent className="p-5">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{stat.label}</p>
                                    <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                                </div>
                                <div className={cn("p-2.5 rounded-lg", stat.color)}>
                                    <stat.icon className="h-5 w-5" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-gray-500">Loading payments...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] text-sm" style={{ borderCollapse: "separate", borderSpacing: "12px 4px" }}>
                            <colgroup>
                                <col className="w-14" />
                                <col className="w-[18%]" />
                                <col className="w-[18%]" />
                                <col className="w-[14%]" />
                                <col className="w-[12%]" />
                                <col className="w-[12%]" />
                                <col className="w-[12%]" />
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
                                                        className={cn(
                                                            "p-1 rounded border shrink-0",
                                                            openFilterColumn === key ? "bg-gray-200 border-gray-400" : "bg-white border-gray-200 hover:bg-gray-100"
                                                        )}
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
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredRows.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-12 text-center text-gray-500">
                                            {rows.length === 0 ? "No payment applications in the database." : "No rows match the current filters."}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredRows.map((r, idx) => (
                                        <tr key={r.id} className="hover:bg-gray-50/80 transition-colors">
                                            <td className="py-4 px-4 text-center text-gray-500 font-medium">{(idx + 1).toString().padStart(2, "0")}</td>
                                            <td className="py-4 px-5 text-left font-mono text-xs text-gray-800 truncate" title={r.transaction_id}>{r.transaction_id || "—"}</td>
                                            <td className="py-4 px-5 text-left font-medium text-gray-900 truncate" title={r.studentName}>{r.studentName || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 whitespace-nowrap">{r.phoneNumber || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 truncate">{r.method || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700">{formatDate(r.date)}</td>
                                            <td className="py-4 px-5 text-left">
                                                <Badge
                                                    className={cn(
                                                        "text-[10px] uppercase tracking-wide px-2 py-0.5 border border-gray-300",
                                                        (r.status ?? "").toLowerCase() === "completed" ? "bg-gray-700 text-white border-gray-700" :
                                                        (r.status ?? "").toLowerCase() === "failed" ? "bg-gray-500 text-white border-gray-500" :
                                                        "bg-white text-gray-700 border-gray-300"
                                                    )}
                                                >
                                                    {r.status || "—"}
                                                </Badge>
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
