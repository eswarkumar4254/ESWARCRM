import { useState, useEffect } from "react"
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell
} from "../components/ui/Table"
import { Badge } from "../components/ui/Badge"
import { Button } from "../components/ui/Button"
import { Calendar, Plus, Check } from "lucide-react"
import { adminFetch, adminFetchJson } from "../lib/api"
import { toast } from "sonner"

interface FollowUpRow {
    id: number
    lead_id: number
    student_name: string
    email: string
    phone: string
    assigned_to: number
    scheduled_at: string | null
    completed_at: string | null
    notes: string
    status: string
}

interface LeadOption {
    id: number
    _id?: string
    studentName?: string
    email?: string
}

interface TeamOption {
    id: number
    name: string
}

export function FollowUps() {
    const [list, setList] = useState<FollowUpRow[]>([])
    const [leads, setLeads] = useState<LeadOption[]>([])
    const [team, setTeam] = useState<TeamOption[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [completingId, setCompletingId] = useState<number | null>(null)
    const [form, setForm] = useState({ lead_id: "", assigned_to: "", scheduled_at: "", notes: "" })

    const loadFollowUps = () => {
        adminFetchJson<FollowUpRow[]>("/api/admin/follow-ups").then((r) => {
            if (r.ok) setList(Array.isArray(r.data) ? r.data : [])
        })
    }

    useEffect(() => {
        let cancelled = false
        adminFetchJson<FollowUpRow[]>("/api/admin/follow-ups")
            .then((result) => {
                if (cancelled) return
                if (result.ok) setList(Array.isArray(result.data) ? result.data : [])
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [])

    useEffect(() => {
        adminFetchJson<LeadOption[]>("/api/admin/leads").then((r) => r.ok && Array.isArray(r.data) && setLeads(r.data))
        adminFetchJson<TeamOption[]>("/api/admin/team").then((r) => r.ok && Array.isArray(r.data) && setTeam(r.data))
    }, [])

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!form.lead_id || !form.assigned_to || !form.scheduled_at) {
            toast.error("Select lead, assignee and schedule date/time.")
            return
        }
        try {
            const res = await adminFetch("/api/admin/follow-ups", {
                method: "POST",
                body: JSON.stringify({
                    lead_id: Number(form.lead_id),
                    assigned_to: Number(form.assigned_to),
                    scheduled_at: new Date(form.scheduled_at).toISOString(),
                    notes: form.notes || "",
                }),
            })
            if (!res.ok) {
                const data = await res.json().catch(() => ({}))
                throw new Error(data.detail || "Failed to create")
            }
            toast.success("Follow-up scheduled")
            setShowForm(false)
            setForm({ lead_id: "", assigned_to: "", scheduled_at: "", notes: "" })
            loadFollowUps()
        } catch (err: any) {
            toast.error(err?.message || "Failed to schedule follow-up")
        }
    }

    const handleComplete = async (id: number) => {
        setCompletingId(id)
        try {
            const res = await adminFetch(`/api/admin/follow-ups/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: "completed" }),
            })
            if (!res.ok) throw new Error("Failed")
            toast.success("Marked as completed")
            loadFollowUps()
        } catch {
            toast.error("Failed to update")
        } finally {
            setCompletingId(null)
        }
    }

    const formatDate = (s: string | null) => {
        if (!s) return "—"
        try {
            return new Date(s).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })
        } catch {
            return s
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Calendar className="h-7 w-7 text-primary" />
                        Follow-up Scheduler
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Daily call planner and follow-up reminders for your assigned students.
                    </p>
                </div>
                <Button
                    className="gap-2"
                    onClick={() => setShowForm(true)}
                >
                    <Plus className="h-4 w-4" /> Schedule Follow-up
                </Button>
            </div>

            {showForm && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="font-bold text-slate-900 mb-4">Schedule a follow-up</h3>
                    <form onSubmit={handleCreate} className="space-y-4 max-w-md">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Student (Lead)</label>
                            <select
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                value={form.lead_id}
                                onChange={(e) => setForm((f) => ({ ...f, lead_id: e.target.value }))}
                                required
                            >
                                <option value="">Select lead</option>
                                {leads.map((l) => (
                                    <option key={l.id ?? l._id} value={l.id ?? l._id}>
                                        {l.studentName || l.email || `Lead #${l.id ?? l._id}`}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Assign to</label>
                            <select
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                value={form.assigned_to}
                                onChange={(e) => setForm((f) => ({ ...f, assigned_to: e.target.value }))}
                                required
                            >
                                <option value="">Select team member</option>
                                {team.map((t) => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Date & time</label>
                            <input
                                type="datetime-local"
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                value={form.scheduled_at}
                                onChange={(e) => setForm((f) => ({ ...f, scheduled_at: e.target.value }))}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Notes (optional)</label>
                            <textarea
                                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                rows={2}
                                value={form.notes}
                                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button type="submit">Schedule</Button>
                            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-muted-foreground">Loading follow-ups...</div>
                ) : (
                    <Table>
                        <TableHeader className="bg-slate-50/50">
                            <TableRow className="border-b border-slate-100">
                                <TableHead className="font-bold py-4 pl-6">Student</TableHead>
                                <TableHead className="font-bold py-4">Contact</TableHead>
                                <TableHead className="font-bold py-4">Scheduled</TableHead>
                                <TableHead className="font-bold py-4">Status</TableHead>
                                <TableHead className="font-bold py-4">Notes</TableHead>
                                <TableHead className="font-bold py-4 text-right pr-6">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {list.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                                        No follow-ups scheduled. Use &quot;Schedule Follow-up&quot; to add one.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                list.map((row) => (
                                    <TableRow key={row.id} className="hover:bg-slate-50/50">
                                        <TableCell className="py-4 pl-6 font-medium">{row.student_name || row.email || "—"}</TableCell>
                                        <TableCell className="py-4 text-slate-600">{row.phone || row.email || "—"}</TableCell>
                                        <TableCell className="py-4">{formatDate(row.scheduled_at)}</TableCell>
                                        <TableCell className="py-4">
                                            <Badge variant={row.status === "completed" ? "default" : "outline"}>
                                                {row.status === "completed" ? "Completed" : "Pending"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="py-4 text-slate-600 max-w-[200px] truncate">{row.notes || "—"}</TableCell>
                                        <TableCell className="py-4 text-right pr-6">
                                            {row.status !== "completed" && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="gap-1"
                                                    disabled={completingId === row.id}
                                                    onClick={() => handleComplete(row.id)}
                                                >
                                                    <Check className="h-3 w-3" /> {completingId === row.id ? "..." : "Complete"}
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                )}
            </div>
        </div>
    )
}
