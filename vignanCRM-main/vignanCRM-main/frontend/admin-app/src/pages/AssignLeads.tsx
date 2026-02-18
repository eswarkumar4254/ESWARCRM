import { useState, useEffect } from "react"
import { Badge } from "../components/ui/Badge"
import { Button } from "../components/ui/Button"
import { UserPlus, Loader2, UserCheck } from "lucide-react"
import { adminFetch, adminFetchJson } from "../lib/api"
import { toast } from "sonner"

interface LeadRow {
    id?: number
    _id?: string
    studentName?: string
    pNumber?: number
    email?: string
    program?: string
    specialization?: string
    campus?: string
    assignedTo?: string | null
    assignedToId?: number | null
}

export function AssignLeads() {
    const [leads, setLeads] = useState<LeadRow[]>([])
    const [leadsLoading, setLeadsLoading] = useState(true)
    const [backfillLoading, setBackfillLoading] = useState(false)

    const loadLeads = () => {
        setLeadsLoading(true)
        adminFetchJson<LeadRow[]>("/api/admin/leads")
            .then((result) => {
                if (result.ok) setLeads(Array.isArray(result.data) ? result.data : [])
                else setLeads([])
            })
            .catch(() => setLeads([]))
            .finally(() => setLeadsLoading(false))
    }

    useEffect(() => {
        loadLeads()
    }, [])

    const unassignedCount = leads.filter((l) => !l.assignedToId && !l.assignedTo).length

    const handleBackfill = async () => {
        setBackfillLoading(true)
        try {
            const res = await adminFetch("/api/admin/assign-unassigned-leads", { method: "POST" })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                toast.error(data.detail || "Failed to assign unassigned leads.")
                return
            }
            toast.success(data.message || `Assigned ${data.assigned_count} lead(s) to counsellors.`)
            loadLeads()
        } catch {
            toast.error("Something went wrong.")
        } finally {
            setBackfillLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-2">
                    <UserPlus className="h-7 w-7 text-primary" />
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Assign counsellors to leads</h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Leads are assigned automatically in round-robin when added. Existing unassigned leads can be assigned below.
                        </p>
                    </div>
                </div>
                {unassignedCount > 0 && (
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={backfillLoading}
                        onClick={handleBackfill}
                        className="gap-2 shrink-0"
                    >
                        {backfillLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserCheck className="h-4 w-4" />}
                        Assign unassigned leads ({unassignedCount})
                    </Button>
                )}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {leadsLoading ? (
                    <div className="p-12 text-center text-gray-500">Loading leads...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] text-sm" style={{ borderCollapse: "separate", borderSpacing: "12px 4px" }}>
                            <colgroup>
                                <col className="w-14" />
                                <col className="w-[16%]" />
                                <col className="w-[16%]" />
                                <col className="w-[12%]" />
                                <col className="w-[12%]" />
                                <col className="w-[12%]" />
                                <col className="w-[14%]" />
                                <col className="w-[14%]" />
                            </colgroup>
                            <thead className="bg-gray-50 border-b-2 border-gray-200">
                                <tr>
                                    <th className="py-3 px-4 text-center font-semibold text-gray-600">S.No</th>
                                    <th className="py-3 px-5 text-left font-semibold text-gray-600">Student Name</th>
                                    <th className="py-3 px-5 text-left font-semibold text-gray-600">Email</th>
                                    <th className="py-3 px-5 text-left font-semibold text-gray-600">Mobile</th>
                                    <th className="py-3 px-5 text-left font-semibold text-gray-600">Campus</th>
                                    <th className="py-3 px-5 text-left font-semibold text-gray-600">Program</th>
                                    <th className="py-3 px-5 text-left font-semibold text-gray-600">Specialization</th>
                                    <th className="py-3 px-5 text-left font-semibold text-gray-600">Assigned To</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {leads.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="py-12 text-center text-gray-500">
                                            No leads found. Add leads from the Leads section first; they will be assigned to counsellors automatically.
                                        </td>
                                    </tr>
                                ) : (
                                    leads.map((lead, idx) => (
                                        <tr key={lead.id ?? lead._id ?? idx} className="hover:bg-gray-50/80 transition-colors">
                                            <td className="py-4 px-4 text-center text-gray-500 font-medium">{(idx + 1).toString().padStart(2, "0")}</td>
                                            <td className="py-4 px-5 text-left font-medium text-gray-900 truncate" title={lead.studentName || ""}>{lead.studentName || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 truncate" title={lead.email || ""}>{lead.email || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 whitespace-nowrap">+91 {lead.pNumber ?? "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 truncate">{lead.campus || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 truncate">{lead.program || "—"}</td>
                                            <td className="py-4 px-5 text-left text-gray-700 truncate">{lead.specialization || "—"}</td>
                                            <td className="py-4 px-5 text-left">
                                                {lead.assignedTo ? (
                                                    <Badge variant="outline" className="text-xs">{lead.assignedTo}</Badge>
                                                ) : (
                                                    <span className="text-gray-400">—</span>
                                                )}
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
