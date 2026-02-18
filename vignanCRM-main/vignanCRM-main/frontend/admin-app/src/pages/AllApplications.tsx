import { useState, useEffect, useMemo } from "react"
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
import {
    ExternalLink,
    Library,
    Search,
    FileDown,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../store/AuthContext"
import { motion, AnimatePresence } from "framer-motion"
import { adminFetch, adminFetchJson } from "../lib/api"
import { toast } from "sonner"
import { downloadApplicationPdf } from "../lib/downloadApplicationPdf"

interface AppRow {
    id: string
    name: string
    email: string
    phone: string
    campus: string
    course: string
    specialization: string
    type: string
    status: string
    assignedTo: string | null
}

export function AllApplications() {
    const navigate = useNavigate()
    const { isSuperAdmin, user } = useAuth()
    const [applications, setApplications] = useState<AppRow[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [filterType, setFilterType] = useState<"All" | "Online" | "Offline">("All")
    const [pdfDownloadingId, setPdfDownloadingId] = useState<string | null>(null)

    const handleDownloadPdf = async (app: AppRow) => {
        setPdfDownloadingId(app.id)
        try {
            const res = await adminFetch(`/api/admin/application-details/?lead_id=${encodeURIComponent(app.id)}`)
            if (!res.ok) {
                toast.error("Failed to load application details")
                return
            }
            const data = await res.json()
            downloadApplicationPdf(data.lead || {}, data.personal || null)
            toast.success("PDF downloaded")
        } catch {
            toast.error("Failed to download PDF")
        } finally {
            setPdfDownloadingId(null)
        }
    }

    useEffect(() => {
        let cancelled = false
        adminFetchJson<AppRow[]>("/api/admin/applications")
            .then((result) => {
                if (cancelled) return
                if (result.ok) {
                    setApplications(Array.isArray(result.data) ? result.data : [])
                } else {
                    setApplications([])
                    toast.error(result.status === 401 ? "Please log in again." : result.error || "Failed to load applications.")
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setApplications([])
                    toast.error("Failed to load applications. Check that the backend is running and try again.")
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => { cancelled = true }
    }, [])

    const filtered = useMemo(() => {
        let result = applications
        if (!isSuperAdmin && user?.name) {
            result = result.filter((s) => !s.assignedTo || s.assignedTo === user.name)
        }
        if (filterType !== "All") {
            result = result.filter((s) => s.type === filterType)
        }
        if (searchQuery) {
            const q = searchQuery.toLowerCase()
            result = result.filter(
                (s) =>
                    s.name.toLowerCase().includes(q) ||
                    s.id.toLowerCase().includes(q) ||
                    s.email.toLowerCase().includes(q)
            )
        }
        return result
    }, [applications, isSuperAdmin, user?.name, filterType, searchQuery])

    return (
        <div className="space-y-6 font-sans">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Library className="h-5 w-5 text-primary" />
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Unified Applications</h1>
                    </div>
                    <p className="text-slate-500 font-medium">Complete overview of both online and offline intake channels.</p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name or ID..."
                            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all font-medium"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex bg-white border border-slate-200 rounded-xl p-1">
                        {(["All", "Online", "Offline"] as const).map((type) => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type)}
                                className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${filterType === type ? "bg-primary text-white shadow-lg" : "text-slate-500 hover:bg-slate-50"}`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-muted-foreground">Loading applications...</div>
                ) : (
                    <Table>
                        <TableHeader className="bg-slate-50/50 text-slate-400 font-bold">
                            <TableRow className="border-b border-slate-100">
                                <TableHead className="py-6 pl-8 uppercase text-[10px] tracking-widest w-16">S.No</TableHead>
                                <TableHead className="uppercase text-[10px] tracking-widest">Inflow</TableHead>
                                <TableHead className="uppercase text-[10px] tracking-widest">Student</TableHead>
                                <TableHead className="uppercase text-[10px] tracking-widest">Contact</TableHead>
                                <TableHead className="uppercase text-[10px] tracking-widest">Campus</TableHead>
                                <TableHead className="uppercase text-[10px] tracking-widest">Academia</TableHead>
                                <TableHead className="uppercase text-[10px] tracking-widest text-center">Assignment</TableHead>
                                <TableHead className="uppercase text-[10px] tracking-widest">Status</TableHead>
                                <TableHead className="text-right pr-8 uppercase text-[10px] tracking-widest">Profile</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <AnimatePresence mode="popLayout">
                                {filtered.map((app, idx) => (
                                    <motion.tr
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={app.id}
                                        className="hover:bg-slate-50/80 transition-all border-b border-slate-100 last:border-0 group"
                                    >
                                        <TableCell className="pl-8">
                                            <span className="text-xs font-bold text-slate-400">{(idx + 1).toString().padStart(2, "0")}</span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={`rounded-lg font-black text-[9px] uppercase px-2 py-0.5 ${app.type === "Online" ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-purple-50 text-purple-600 border-purple-100"}`}
                                            >
                                                {app.type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-black text-slate-900 leading-none">{app.name}</p>
                                            <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase font-mono">{app.id}</p>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1">
                                                <p className="text-[10px] font-bold text-slate-600 truncate max-w-[120px]">{app.email}</p>
                                                <p className="text-[9px] font-black text-slate-400 uppercase">{app.phone}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-tight">{app.campus || "—"}</span>
                                        </TableCell>
                                        <TableCell>
                                            <p className="text-[10px] font-black text-slate-700 leading-tight uppercase">{app.course || "—"}</p>
                                            <p className="text-[9px] font-bold text-slate-400">{app.specialization || "—"}</p>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-center">
                                                {app.assignedTo ? (
                                                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-3 py-1 rounded-xl">
                                                        <div className="h-5 w-5 rounded-md bg-primary/10 flex items-center justify-center text-[8px] text-primary font-black">
                                                            {app.assignedTo.charAt(0)}
                                                        </div>
                                                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter italic">{app.assignedTo}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest bg-amber-50 px-2 py-1 rounded-lg">—</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className={`h-1.5 w-1.5 rounded-full ${app.status === "Success" ? "bg-emerald-500" : "bg-amber-500"}`} />
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{app.status}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right pr-8">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    type="button"
                                                    title="Download application (PDF)"
                                                    onClick={() => handleDownloadPdf(app)}
                                                    disabled={pdfDownloadingId !== null}
                                                    className="p-2 rounded-lg text-slate-500 hover:bg-primary/10 hover:text-primary transition-colors disabled:opacity-50"
                                                >
                                                    <FileDown className="h-4 w-4" />
                                                </button>
                                                <Button variant="ghost" size="sm" className="h-10 w-10 p-0 rounded-xl transition-all" onClick={() => navigate(`/leads/${app.id}`)}>
                                                    <ExternalLink className="h-4 w-4 text-slate-400 group-hover:text-primary" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </TableBody>
                    </Table>
                )}

                {!loading && filtered.length === 0 && (
                    <div className="p-20 text-center">
                        <Library className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                        <h3 className="text-lg font-black text-slate-900">No records</h3>
                        <p className="text-slate-500 font-medium">No applications match your current filters.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
