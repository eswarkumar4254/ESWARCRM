import { useState, useEffect } from "react"
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell
} from "../components/ui/Table"
import { Button } from "../components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { Tag, Plus } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { adminFetch, adminFetchJson, clearAdminToken } from "../lib/api"
import { useAuth } from "../store/AuthContext"
import { toast } from "sonner"

interface CouponRow {
    id: number
    code: string
    discount: number
    expires_at: string | null
    created_at: string | null
}

export function Coupons() {
    const navigate = useNavigate()
    const { user, logout } = useAuth()
    const isSuperAdmin = user?.role === "SUPER_ADMIN"
    const [list, setList] = useState<CouponRow[]>([])
    const [loading, setLoading] = useState(true)
    const [code, setCode] = useState("")
    const [discount, setDiscount] = useState("")
    const [expiresAt, setExpiresAt] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const loadCoupons = () => {
        adminFetchJson<CouponRow[]>("/api/admin/coupons").then((result) => {
            if (result.ok) setList(Array.isArray(result.data) ? result.data : [])
        })
    }

    useEffect(() => {
        let cancelled = false
        adminFetchJson<CouponRow[]>("/api/admin/coupons")
            .then((result) => {
                if (cancelled) return
                if (result.ok) setList(Array.isArray(result.data) ? result.data : [])
                else {
                    if (result.status === 401) {
                        toast.error("Please log in again.")
                        clearAdminToken()
                        logout()
                        navigate("/login", { replace: true })
                    } else {
                        toast.error(result.error || "Failed to load coupons")
                    }
                }
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [logout, navigate])

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        const codeTrim = code.trim().toUpperCase()
        const discountNum = parseFloat(discount)
        if (!codeTrim) {
            toast.error("Enter a coupon code")
            return
        }
        if (isNaN(discountNum) || discountNum < 0) {
            toast.error("Enter a valid discount amount (≥ 0)")
            return
        }
        setSubmitting(true)
        try {
            const res = await adminFetch("/api/admin/coupons", {
                method: "POST",
                body: JSON.stringify({
                    code: codeTrim,
                    discount: discountNum,
                    expires_at: expiresAt.trim() || undefined,
                }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                if (res.status === 401) {
                    toast.error("Please log in again.")
                    clearAdminToken()
                    logout()
                    navigate("/login", { replace: true })
                } else {
                    toast.error(data?.detail || "Failed to create coupon")
                }
                return
            }
            toast.success("Coupon created. Share this code with students for discounted payment.")
            setCode("")
            setDiscount("")
            setExpiresAt("")
            loadCoupons()
        } catch {
            toast.error("Failed to create coupon. Check your connection.")
        } finally {
            setSubmitting(false)
        }
    }

    const formatTimestamp = (s: string | null) => {
        if (!s) return "—"
        const d = new Date(s)
        return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Tag className="h-7 w-7 text-primary" />
                    Coupon Codes
                </h1>
                <p className="text-muted-foreground mt-1">
                    {isSuperAdmin
                        ? "Create and delete coupons. Share the code with students; they enter it at payment to get the discount. Counsellors can only view the list and see which coupon a lead used on the lead detail page."
                        : "View coupon codes created by your organization. You cannot create or delete coupons. When a lead pays with a coupon, you can see it on their lead detail page."}
                </p>
            </div>

            {isSuperAdmin && (
                <Card className="border-slate-200">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5" /> Create new coupon
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-4">
                            <div className="flex-1 min-w-[140px]">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Code</label>
                                <input
                                    type="text"
                                    placeholder="e.g. WELCOME100"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                                />
                            </div>
                            <div className="w-32">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Discount (₹)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="100"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    value={discount}
                                    onChange={(e) => setDiscount(e.target.value)}
                                />
                            </div>
                            <div className="w-40">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Expires (optional)</label>
                                <input
                                    type="date"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    value={expiresAt}
                                    onChange={(e) => setExpiresAt(e.target.value)}
                                />
                            </div>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? "Creating..." : "Create coupon"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-muted-foreground">Loading coupons...</div>
                ) : (
                    <Table>
                        <TableHeader className="bg-slate-50/50">
                            <TableRow className="border-b border-slate-100">
                                <TableHead className="font-bold py-4 pl-6 w-14 text-center">S.No</TableHead>
                                <TableHead className="font-bold py-4">Code</TableHead>
                                <TableHead className="font-bold py-4">Discount (₹)</TableHead>
                                <TableHead className="font-bold py-4">Expires</TableHead>
                                <TableHead className="font-bold py-4">Timestamp</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {list.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                                        {isSuperAdmin ? "No coupons yet. Create one above and share the code with students." : "No coupons in your organization yet."}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                list.map((row, idx) => (
                                    <TableRow key={row.id} className="hover:bg-slate-50/50">
                                        <TableCell className="py-4 pl-6 w-14 text-center font-medium text-slate-500">{(idx + 1).toString().padStart(2, "0")}</TableCell>
                                        <TableCell className="py-4 font-mono font-semibold">{row.code}</TableCell>
                                        <TableCell className="py-4">₹{Number(row.discount).toFixed(2)}</TableCell>
                                        <TableCell className="py-4 text-slate-500 text-sm">
                                            {row.expires_at ? new Date(row.expires_at).toLocaleDateString("en-IN") : "No expiry"}
                                        </TableCell>
                                        <TableCell className="py-4 text-slate-500 text-sm">{formatTimestamp(row.created_at)}</TableCell>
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
