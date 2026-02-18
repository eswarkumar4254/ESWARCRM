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
import { Users, Plus, X, Loader2, Trash2 } from "lucide-react"
import { adminFetch, adminFetchJson } from "../lib/api"
import { toast } from "sonner"

interface TeamRow {
    id: number
    name: string
    email: string
    role: string
    is_active: boolean
}

export function Counsellors() {
    const [list, setList] = useState<TeamRow[]>([])
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)
    const [createLoading, setCreateLoading] = useState(false)
    const [deletingId, setDeletingId] = useState<number | null>(null)
    const [form, setForm] = useState({ email: "", name: "" })

    const load = () => {
        setLoading(true)
        adminFetchJson<TeamRow[]>("/api/admin/team?full=true")
            .then((result) => {
                if (result.ok) {
                    setList(Array.isArray(result.data) ? result.data : [])
                } else {
                    setList([])
                    toast.error(result.status === 401 ? "Please log in again." : result.error || "Failed to load team.")
                }
            })
            .catch(() => {
                setList([])
                toast.error("Failed to load counsellors. Check that the backend is running.")
            })
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        load()
    }, [])

    const handleCreateCounsellor = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!form.email.trim()) {
            toast.error("Email is required.")
            return
        }
        setCreateLoading(true)
        try {
            const res = await adminFetch("/api/admin/counsellors", {
                method: "POST",
                body: JSON.stringify({
                    email: form.email.trim().toLowerCase(),
                    name: form.name.trim() || undefined,
                }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                toast.error(Array.isArray(data.detail) ? data.detail[0]?.msg : data.detail || "Failed to create counsellor.")
                return
            }
            const emailSent = data.email_sent === true
            const tempPass = data.password
            if (emailSent) {
                toast.success("Counsellor created. Login details sent to their email.")
            } else {
                toast.success(tempPass ? `Counsellor created. Email failed. Temporary password: ${tempPass}` : "Counsellor created. Configure SMTP to send login details by email.")
            }
            setModalOpen(false)
            setForm({ email: "", name: "" })
            load()
        } catch {
            toast.error("Something went wrong.")
        } finally {
            setCreateLoading(false)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Remove this counsellor? They will no longer be able to log in.")) return
        setDeletingId(id)
        try {
            const res = await adminFetch(`/api/admin/counsellors/${id}`, { method: "DELETE" })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                toast.error(data?.detail || "Failed to delete counsellor.")
                return
            }
            toast.success("Counsellor removed.")
            load()
        } catch {
            toast.error("Something went wrong.")
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Users className="h-7 w-7 text-primary" />
                        Counsellor Accounts
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Team members in your organization. Only Super Admin can create counsellors here.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
                >
                    <Plus className="h-4 w-4" /> Add Counsellor
                </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-muted-foreground">Loading team...</div>
                ) : (
                    <Table>
                        <TableHeader className="bg-slate-50/50">
                            <TableRow className="border-b border-slate-100">
                                <TableHead className="font-bold py-4 pl-6 w-14 text-center">S.No</TableHead>
                                <TableHead className="font-bold py-4">Name</TableHead>
                                <TableHead className="font-bold py-4">Email</TableHead>
                                <TableHead className="font-bold py-4">Role</TableHead>
                                <TableHead className="font-bold py-4">Status</TableHead>
                                <TableHead className="font-bold py-4 text-right pr-6">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {list.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                                        No team members found. As Super Admin, use &quot;Add Counsellor&quot; to create counsellor accounts.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                list.map((row, idx) => (
                                    <TableRow key={row.id} className="hover:bg-slate-50/50">
                                        <TableCell className="py-4 pl-6 w-14 text-center font-medium text-slate-500">{(idx + 1).toString().padStart(2, "0")}</TableCell>
                                        <TableCell className="py-4 font-medium">{row.name || row.email}</TableCell>
                                        <TableCell className="py-4 text-slate-600">{row.email}</TableCell>
                                        <TableCell className="py-4">
                                            <Badge variant={row.role === "SUPER_ADMIN" ? "default" : "outline"}>
                                                {row.role === "SUPER_ADMIN" ? "Super Admin" : "Counsellor"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="py-4">
                                            <span className={row.is_active ? "text-emerald-600 font-medium" : "text-slate-400"}>
                                                {row.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </TableCell>
                                        <TableCell className="py-4 text-right pr-6">
                                            {row.role === "COUNSELLOR" ? (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="text-destructive hover:bg-destructive/10"
                                                    disabled={deletingId === row.id}
                                                    onClick={() => handleDelete(row.id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            ) : (
                                                <span className="text-slate-400">—</span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                )}
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white border border-slate-200 w-full max-w-md rounded-xl shadow-xl overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-slate-200">
                            <h3 className="text-lg font-bold">Add Counsellor</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="text-slate-500 hover:text-slate-800">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateCounsellor} className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                                    placeholder="Full name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary"
                                    placeholder="counsellor@example.com"
                                    required
                                />
                            </div>
                            <p className="text-xs text-slate-500">
                                A password will be auto-generated (CRM + 4 digits) and sent to this email along with login details.
                            </p>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="flex-1 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createLoading}
                                    className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {createLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
