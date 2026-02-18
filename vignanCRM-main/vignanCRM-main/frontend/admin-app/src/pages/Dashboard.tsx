import {
    Users,
    AlertCircle,
    Calendar,
    Target,
    CreditCard,
} from "lucide-react"
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
} from "recharts"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { useAuth } from "../store/AuthContext"
import { cn } from "../lib/utils"
import { adminFetchJson } from "../lib/api"
import { toast } from "sonner"

const CHART_COLORS = ["#374151", "#6b7280", "#9ca3af", "#d1d5db", "#4b5563", "#111827"]

interface Stats {
    totalLeads: number
    totalPaymentsCompleted: number
    totalRevenue: number
    pendingLeads: number
}

interface ChartData {
    leadsByDate: { date: string; label: string; leads: number }[]
    applicationStatus: { name: string; value: number }[]
    paymentStatus: { name: string; value: number }[]
    revenueByDate: { date: string; label: string; revenue: number }[]
    leadType: { name: string; value: number }[]
    callStatus: { name: string; value: number }[]
    leadsByProgram?: { name: string; value: number }[]
    leadsBySpecialization?: { name: string; value: number }[]
    leadsByCampus?: { name: string; value: number }[]
    paymentMethod?: { name: string; value: number }[]
    paymentsByDate?: { date: string; label: string; count: number }[]
    followUpsByStatus?: { name: string; value: number }[]
    followUpsByDate?: { date: string; label: string; count: number }[]
    couponsByActive?: { name: string; value: number }[]
    legacyPaymentsByDate?: { date: string; label: string; count: number }[]
}

const tooltipStyle = { backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px", fontSize: "12px" }

/** Only show chart when category data has at least one non-zero value */
function hasValidCategoryData(arr: { name: string; value: number }[] | undefined): boolean {
    if (!arr || arr.length === 0) return false
    return arr.some((x) => Number(x.value) > 0)
}

/** Only show time-series chart when there is at least one data point with value > 0 */
function hasValidTimeSeriesData<T extends Record<string, unknown>>(
    arr: T[] | undefined,
    valueKey: keyof T
): boolean {
    if (!arr || arr.length === 0) return false
    return arr.some((x) => Number(x[valueKey]) > 0)
}

const PROGRAM_FILTER_OPTIONS = [
    { value: "all", label: "All" },
    { value: "undergraduate", label: "Undergraduate" },
    { value: "postgraduate", label: "Postgraduate" },
    { value: "doctorate", label: "Doctorate" },
] as const

export function Dashboard() {
    const { user, isSuperAdmin } = useAuth()
    const [programFilter, setProgramFilter] = useState<string>("all")
    const [stats, setStats] = useState<Stats | null>(null)
    const [chartData, setChartData] = useState<ChartData | null>(null)
    const [loading, setLoading] = useState(true)
    const [chartsLoading, setChartsLoading] = useState(true)

    useEffect(() => {
        let cancelled = false
        const url = programFilter === "all" ? "/api/admin/stats" : `/api/admin/stats?program=${encodeURIComponent(programFilter)}`
        adminFetchJson<Stats | null>(url)
            .then((result) => {
                if (cancelled) return
                if (result.ok) setStats(result.data ?? null)
                else {
                    setStats(null)
                    toast.error(result.status === 401 ? "Please log in again." : result.error || "Failed to load stats.")
                }
            })
            .catch(() => {
                if (!cancelled) { setStats(null); toast.error("Failed to load stats.") }
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [programFilter])

    useEffect(() => {
        let cancelled = false
        const url = programFilter === "all" ? "/api/admin/dashboard-charts" : `/api/admin/dashboard-charts?program=${encodeURIComponent(programFilter)}`
        adminFetchJson<ChartData | null>(url)
            .then((result) => {
                if (cancelled) return
                if (result.ok) setChartData(result.data ?? null)
                else setChartData(null)
            })
            .catch(() => { if (!cancelled) setChartData(null) })
            .finally(() => { if (!cancelled) setChartsLoading(false) })
        return () => { cancelled = true }
    }, [programFilter])

    const totalLeads = stats?.totalLeads ?? 0
    const totalPayments = stats?.totalPaymentsCompleted ?? 0
    const revenue = stats?.totalRevenue ?? 0
    const pending = Math.max(0, totalLeads - totalPayments)
    const conversionPct = totalLeads > 0 ? Math.round((totalPayments / totalLeads) * 100) : 0
    const revenueFormatted = revenue >= 1e5 ? `₹ ${(revenue / 1e5).toFixed(1)}L` : `₹ ${Math.round(revenue).toLocaleString("en-IN")}`

    const data = chartData ?? ({} as ChartData)

    return (
        <div className="space-y-8 pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                        Dashboard
                        <Badge variant="outline" className="text-[10px] py-0 bg-gray-100 text-gray-700 border-gray-300">
                            {user?.role === "SUPER_ADMIN" ? "Super Admin" : "Counsellor"}
                        </Badge>
                    </h1>
                    <p className="text-gray-600 text-sm mt-1">
                        Welcome, <span className="font-semibold text-gray-900">{user?.name}</span>. Overview of key metrics.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex bg-white border border-gray-200 rounded-lg p-1">
                        {PROGRAM_FILTER_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => setProgramFilter(opt.value)}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-semibold uppercase tracking-wide rounded-md transition-all",
                                    programFilter === opt.value ? "bg-gray-700 text-white shadow" : "text-gray-600 hover:bg-gray-100"
                                )}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-200">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">
                            {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: isSuperAdmin ? "Total Leads" : "Assigned Students", value: loading ? "—" : totalLeads.toLocaleString("en-IN"), icon: Users, border: "border-l-4 border-gray-500" },
                    { label: "Conversion Rate", value: loading ? "—" : `${conversionPct}%`, icon: Target, border: "border-l-4 border-gray-600" },
                    { label: isSuperAdmin ? "Gross Revenue" : "Revenue", value: loading ? "—" : revenueFormatted, icon: CreditCard, border: "border-l-4 border-gray-500" },
                    { label: "Pending (no payment)", value: loading ? "—" : pending, icon: AlertCircle, border: "border-l-4 border-gray-400" },
                ].map((card, i) => (
                    <Card key={i} className={cn("overflow-hidden border border-gray-200 bg-white", card.border)}>
                        <CardContent className="p-5">
                            <div className={cn("p-2.5 rounded-lg bg-gray-100 text-gray-700 inline-block")}><card.icon className="h-5 w-5" /></div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mt-3">{card.label}</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {chartsLoading ? (
                <Card className="border border-gray-200 bg-white p-8">
                    <div className="h-[320px] flex items-center justify-center text-gray-500">Loading charts…</div>
                </Card>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {hasValidTimeSeriesData(data.leadsByDate, "leads") && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Leads Over Time (leads.created_at)</CardTitle>
                                <p className="text-xs text-gray-500">Last 30 days — days with activity only</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.leadsByDate!} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#374151" }} />
                                            <Bar dataKey="leads" fill="#374151" radius={[4, 4, 0, 0]} name="Leads" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidTimeSeriesData(data.revenueByDate, "revenue") && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Revenue Over Time (payment_applications)</CardTitle>
                                <p className="text-xs text-gray-500">Completed payments — days with revenue only</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={data.revenueByDate!} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#6b7280" stopOpacity={0.3} />
                                                    <stop offset="100%" stopColor="#6b7280" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? (v / 1000) + "k" : String(v))} />
                                            <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => [`₹ ${Number(value).toLocaleString("en-IN")}`, "Revenue"]} />
                                            <Area type="monotone" dataKey="revenue" stroke="#4b5563" strokeWidth={2} fill="url(#revenueGrad)" name="Revenue" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.applicationStatus) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Application Status (leads.application_status)</CardTitle>
                                <p className="text-xs text-gray-500">Leads by status</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={data.applicationStatus!} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                                {data.applicationStatus!.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={tooltipStyle} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.callStatus) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Call Status (leads.call_status)</CardTitle>
                                <p className="text-xs text-gray-500">Leads by call status</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.callStatus!} layout="vertical" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                                            <XAxis type="number" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar dataKey="value" fill="#6b7280" radius={[0, 4, 4, 0]} name="Count" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.leadType) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Lead Type (leads.lead_type)</CardTitle>
                                <p className="text-xs text-gray-500">Online vs Offline</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={data.leadType!} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                                {data.leadType!.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={tooltipStyle} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.leadsByProgram) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Leads by Program (leads.program)</CardTitle>
                                <p className="text-xs text-gray-500">Distribution by program</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.leadsByProgram!} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} interval={0} />
                                            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar dataKey="value" fill="#374151" radius={[4, 4, 0, 0]} name="Leads" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.leadsBySpecialization) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Leads by Specialization (leads.specialization)</CardTitle>
                                <p className="text-xs text-gray-500">Distribution by specialization</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.leadsBySpecialization!} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} interval={0} />
                                            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar dataKey="value" fill="#6b7280" radius={[4, 4, 0, 0]} name="Leads" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.leadsByCampus) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Leads by Campus (leads.campus)</CardTitle>
                                <p className="text-xs text-gray-500">Distribution by campus</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.leadsByCampus!} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6b7280" }} axisLine={false} tickLine={false} interval={0} />
                                            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar dataKey="value" fill="#4b5563" radius={[4, 4, 0, 0]} name="Leads" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.paymentStatus) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Payment Status (payment_applications.payment_status)</CardTitle>
                                <p className="text-xs text-gray-500">Payments by status</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={data.paymentStatus!} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                                {data.paymentStatus!.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={tooltipStyle} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.paymentMethod) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Payment Method (payment_applications.payment_method)</CardTitle>
                                <p className="text-xs text-gray-500">Distribution by method</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.paymentMethod!} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar dataKey="value" fill="#374151" radius={[4, 4, 0, 0]} name="Count" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidTimeSeriesData(data.paymentsByDate, "count") && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Payments Count Over Time (payment_applications.created_at)</CardTitle>
                                <p className="text-xs text-gray-500">Last 30 days — days with payments only</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.paymentsByDate!} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar dataKey="count" fill="#6b7280" radius={[4, 4, 0, 0]} name="Payments" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.followUpsByStatus) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Follow-ups by Status (follow_ups.status)</CardTitle>
                                <p className="text-xs text-gray-500">Pending / completed / cancelled</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={data.followUpsByStatus!} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                                {data.followUpsByStatus!.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={tooltipStyle} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidTimeSeriesData(data.followUpsByDate, "count") && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Follow-ups Over Time (follow_ups.created_at)</CardTitle>
                                <p className="text-xs text-gray-500">Last 30 days — days with follow-ups only</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.followUpsByDate!} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar dataKey="count" fill="#4b5563" radius={[4, 4, 0, 0]} name="Follow-ups" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidCategoryData(data.couponsByActive) && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Coupons (coupons.is_active)</CardTitle>
                                <p className="text-xs text-gray-500">Active vs Inactive</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={data.couponsByActive!} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                                {data.couponsByActive!.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                                            </Pie>
                                            <Tooltip contentStyle={tooltipStyle} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {hasValidTimeSeriesData(data.legacyPaymentsByDate, "count") && (
                        <Card className="border border-gray-200 bg-white overflow-hidden">
                            <CardHeader className="border-b border-gray-100 pb-4">
                                <CardTitle className="text-lg font-semibold text-gray-900">Legacy Payments Over Time (payments_all.created_at)</CardTitle>
                                <p className="text-xs text-gray-500">Last 30 days — days with payments only</p>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.legacyPaymentsByDate!} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar dataKey="count" fill="#9ca3af" radius={[4, 4, 0, 0]} name="Payments" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {!chartsLoading && !hasValidTimeSeriesData(data.leadsByDate, "leads") && !hasValidTimeSeriesData(data.revenueByDate, "revenue") && !hasValidCategoryData(data.applicationStatus) && !hasValidCategoryData(data.paymentStatus) && (
                        <Card className="border border-gray-200 bg-white p-8 col-span-full">
                            <p className="text-gray-500 text-center">No chart data yet. Add leads and payments to see charts here.</p>
                        </Card>
                    )}
                </div>
            )}
        </div>
    )
}
