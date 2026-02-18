import { BarChart3 } from "lucide-react"
import { useState, useEffect } from "react"
import { adminFetchJson } from "../lib/api"
import { toast } from "sonner"

export function Analytics() {
  const [stats, setStats] = useState<{ totalLeads?: number; totalPaymentsCompleted?: number; totalRevenue?: number } | null>(null)
  useEffect(() => {
    adminFetchJson<{ totalLeads?: number; totalPaymentsCompleted?: number; totalRevenue?: number } | null>("/api/admin/stats")
      .then((result) => {
        if (result.ok) setStats(result.data ?? null)
        else {
          setStats(null)
          toast.error(result.status === 401 ? "Please log in again." : result.error || "Failed to load analytics.")
        }
      })
      .catch(() => {
        setStats(null)
        toast.error("Failed to load analytics. Check that the backend is running and try again.")
      })
  }, [])
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <BarChart3 className="h-7 w-7 text-primary" />
        Conversion & Revenue Analytics
      </h1>
      <p className="text-muted-foreground">Admission funnel and revenue summary.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500 tracking-wider">Total Leads</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats?.totalLeads ?? "—"}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500 tracking-wider">Payments Completed</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats?.totalPaymentsCompleted ?? "—"}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500 tracking-wider">Revenue</p>
          <p className="text-2xl font-black text-slate-900 mt-1">₹ {stats?.totalRevenue != null ? Number(stats.totalRevenue).toLocaleString("en-IN") : "—"}</p>
        </div>
      </div>
    </div>
  )
}
