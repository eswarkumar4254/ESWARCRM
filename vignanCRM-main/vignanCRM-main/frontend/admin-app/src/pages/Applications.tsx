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
import {
    FileText,
    Mail,
    Phone,
    Users
} from "lucide-react"
import { useAuth } from "../store/AuthContext"
import { motion, AnimatePresence } from "framer-motion"
import { adminFetchJson } from "../lib/api"
import { toast } from "sonner"

interface AppRow {
    id: string
    name: string
    email: string
    phone: string
    campus: string
    course: string
    specialization: string
    status: string
    assignedTo: string | null
}

export function Applications() {
    const { isSuperAdmin, user } = useAuth()
    const [students, setStudents] = useState<AppRow[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let cancelled = false
        adminFetchJson<AppRow[]>("/api/admin/applications")
            .then((result) => {
                if (cancelled) return
                if (result.ok) {
                    setStudents(Array.isArray(result.data) ? result.data : [])
                } else {
                    setStudents([])
                    toast.error(result.status === 401 ? "Please log in again." : result.error || "Failed to load applications.")
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setStudents([])
                    toast.error("Failed to load applications. Check that the backend is running and try again.")
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => { cancelled = true }
    }, [])

    const filteredStudents = isSuperAdmin
        ? students
        : students.filter((s) => !s.assignedTo || s.assignedTo === user?.name)

    return (
        <div className="space-y-6 font-sans">
            <div className="flex justify-between items-center">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <FileText className="h-5 w-5 text-primary" />
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Online Applications</h1>
                    </div>
                    <p className="text-slate-500 font-medium">Manage and review successful applicant records from the student portal.</p>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden relative">
                {loading ? (
                    <div className="p-12 text-center text-muted-foreground">Loading applications...</div>
                ) : (
                    <Table>
                        <TableHeader className="bg-slate-50/50">
                            <TableRow className="border-b border-slate-100">
                                <TableHead className="font-black uppercase text-[10px] tracking-widest py-6 pl-8 w-16">S.No</TableHead>
                                <TableHead className="font-black uppercase text-[10px] tracking-widest text-slate-900">Student</TableHead>
                                <TableHead className="font-black uppercase text-[10px] tracking-widest text-slate-900">Contact Details</TableHead>
                                <TableHead className="font-black uppercase text-[10px] tracking-widest">Campus</TableHead>
                                <TableHead className="font-black uppercase text-[10px] tracking-widest">Program & Specialization</TableHead>
                                <TableHead className="font-black uppercase text-[10px] tracking-widest">Payment Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <AnimatePresence mode="popLayout">
                                {filteredStudents.map((std, idx) => (
                                    <motion.tr
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={std.id}
                                        className="hover:bg-slate-50/80 transition-all border-b border-slate-100 last:border-0 group"
                                    >
                                        <TableCell className="pl-8">
                                            <span className="text-xs font-bold text-slate-400">{(idx + 1).toString().padStart(2, "0")}</span>
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-black text-slate-900 leading-none">{std.name}</p>
                                            <span className="text-[10px] font-black text-slate-400 font-mono tracking-tighter uppercase mt-1 block px-1.5 py-0.5 bg-slate-100 rounded-md w-fit">ID: {std.id}</span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1">
                                                <p className="text-xs font-bold text-slate-600 flex items-center gap-2">
                                                    <Mail className="h-3 w-3 text-slate-400" /> {std.email}
                                                </p>
                                                <p className="text-[10px] font-black text-slate-400 flex items-center gap-2 uppercase tracking-tight">
                                                    <Phone className="h-3 w-3 text-slate-400" /> {std.phone}
                                                </p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="rounded-lg border-primary/20 bg-primary/5 text-primary font-black uppercase text-[9px] px-2.5 py-1">
                                                {std.campus || "—"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <p className="text-xs font-black text-slate-700 leading-tight uppercase tracking-tight">{std.course || "—"}</p>
                                            <p className="text-[10px] font-bold text-slate-400 mt-0.5">{std.specialization || "—"}</p>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                {std.status === "Success" ? (
                                                    <>
                                                        <div className="h-2 w-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Secured</span>
                                                    </>
                                                ) : (
                                                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Pending</span>
                                                )}
                                            </div>
                                        </TableCell>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </TableBody>
                    </Table>
                )}

                {!loading && filteredStudents.length === 0 && (
                    <div className="p-20 text-center space-y-4">
                        <div className="h-16 w-16 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                            <Users className="h-8 w-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-black text-slate-900">No applications found</h3>
                        <p className="text-slate-500 font-medium max-w-xs mx-auto">Applications from the student portal will appear here once submitted.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
