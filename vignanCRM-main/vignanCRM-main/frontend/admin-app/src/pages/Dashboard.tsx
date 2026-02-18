import { useState, useEffect, useCallback } from "react"
import {
    Users,
    TrendingUp,
    CreditCard,
    AlertCircle,
    UserCheck,
    CalendarCheck,
    Calendar,
    Target,
    Filter,
    ArrowRight,
    Loader2
} from "lucide-react"
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts"
import { adminFetchJson } from "../lib/api"
import { useAuth } from "../store/AuthContext"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { useNavigate } from "react-router-dom"

interface DashboardStats {
    totalLeads: number
    totalPaymentsCompleted: number
    totalRevenue: number
    pendingPayments: number
    conversionRate: number
    activeCounsellors: number
    admissionsThisMonth: number
}

interface ExecutiveChartData {
    leadsTrend: { name: string; value: number }[]
    monthlyRevenue: { name: string; value: number }[]
    leadStatus: { name: string; value: number }[]
    coursePerformance: { name: string; value: number }[]
    paymentModes: { name: string; value: number }[]
}

const DASHBOARD_COLORS = {
    primary: "#2563EB",
    success: "#0F766E",
    slate: "#64748B",
    amber: "#D97706",
    red: "#B91C1C"
}

const PALETTE = [
    DASHBOARD_COLORS.primary,
    DASHBOARD_COLORS.success,
    DASHBOARD_COLORS.slate,
    DASHBOARD_COLORS.amber,
    DASHBOARD_COLORS.red,
    "#334155",
    "#475569"
]

export function Dashboard() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [chartData, setChartData] = useState<ExecutiveChartData | null>(null)
    const [filters, setFilters] = useState({
        course: "all",
        region: "all",
        startDate: "",
        endDate: ""
    })

    const fetchDashboardData = useCallback(async () => {
        setLoading(true)
        const params = new URLSearchParams()
        if (filters.course && filters.course !== "all") params.set("program", filters.course)
        if (filters.region && filters.region !== "all") params.set("region", filters.region)
        if (filters.startDate) params.set("start_date", filters.startDate)
        if (filters.endDate) params.set("end_date", filters.endDate)
        const qs = params.toString() ? `?${params.toString()}` : ""

        const [statsRes, chartsRes] = await Promise.all([
            adminFetchJson<DashboardStats>(`/api/admin/stats${qs}`),
            adminFetchJson<ExecutiveChartData>(`/api/admin/dashboard-charts${qs}`)
        ])

        if (statsRes.ok) setStats(statsRes.data)
        if (chartsRes.ok) setChartData(chartsRes.data)

        setLoading(false)
    }, [filters])

    useEffect(() => {
        fetchDashboardData()
    }, [fetchDashboardData])

    const handleSegmentClick = (filterType: string, value: string) => {
        const searchParams = new URLSearchParams()
        searchParams.append(filterType, value)
        navigate(`/admin/leads?${searchParams.toString()}`)
    }

    const formatCurrency = (val: number) =>
        `₹ ${val >= 100000 ? (val / 100000).toFixed(2) + " L" : val.toLocaleString("en-IN")}`

    if (loading && !stats) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                <Loader2 className="h-10 w-10 animate-spin text-slate-300" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Initializing Executive Decision Engine...</p>
            </div>
        )
    }

    return (
        <div className="max-w-[1600px] mx-auto space-y-8 pb-12 font-sans antialiased bg-[#F8FAFC]/50 p-6 rounded-lg">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-slate-900 rounded-xl flex items-center justify-center shadow-lg shadow-slate-200">
                            <TrendingUp className="h-5 w-5 text-white" />
                        </div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Executive Overview</h1>
                    </div>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-2 ml-1">
                        Welcome, <span className="text-slate-900 font-bold">{user?.name}</span> • <span className="text-emerald-600">Optimal</span> • Last updated: {new Date().toLocaleTimeString()}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-2 px-3 border-r border-slate-100">
                        <Filter className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Parameters:</span>
                    </div>

                    <select
                        className="bg-transparent text-[10px] font-black uppercase tracking-widest text-slate-600 focus:outline-none cursor-pointer"
                        value={filters.course}
                        onChange={(e) => setFilters((p: any) => ({ ...p, course: e.target.value }))}
                    >
                        <option value="all">All Programs</option>
                        <option value="undergraduate">Undergraduate</option>
                        <option value="postgraduate">Postgraduate</option>
                        <option value="doctorate">Doctorate</option>
                    </select>

                    <select
                        className="bg-transparent text-[10px] font-black uppercase tracking-widest text-slate-600 focus:outline-none cursor-pointer"
                        value={filters.region}
                        onChange={(e) => setFilters((p: any) => ({ ...p, region: e.target.value }))}
                    >
                        <option value="all">Global (All Regions)</option>
                        <option value="guntur">Guntur Campus</option>
                        <option value="Hyderabad">Hyderabad Campus</option>
                    </select>

                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-[10px] font-black text-slate-600">
                            {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                        </span>
                    </div>
                </div>
            </div>

            {/* KPI Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                    { label: "Total Leads", value: stats?.totalLeads, icon: Users, color: DASHBOARD_COLORS.slate },
                    { label: "Conversion Rate", value: `${stats?.conversionRate}%`, icon: Target, color: DASHBOARD_COLORS.primary },
                    { label: "Gross Revenue", value: stats?.totalRevenue, icon: CreditCard, color: DASHBOARD_COLORS.success, format: formatCurrency },
                    { label: "Pending Payments", value: stats?.pendingPayments, icon: AlertCircle, color: DASHBOARD_COLORS.amber },
                    { label: "Active Counsellors", value: stats?.activeCounsellors, icon: UserCheck, color: DASHBOARD_COLORS.primary },
                    { label: "Monthly Admissions", value: stats?.admissionsThisMonth, icon: CalendarCheck, color: DASHBOARD_COLORS.success },
                ].map((kpi, i) => (
                    <Card key={i} className="border-none bg-white shadow-sm rounded-lg overflow-hidden group hover:shadow-xl transition-all duration-500">
                        <CardContent className="p-5">
                            <div className="flex items-center justify-between">
                                <div className="p-2 rounded-xl bg-slate-50 text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-colors duration-500">
                                    <kpi.icon className="h-4 w-4" />
                                </div>
                                <ArrowRight className="h-3 w-3 text-slate-100 group-hover:text-slate-300 transition-colors" />
                            </div>
                            <div className="mt-4">
                                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">{kpi.label}</p>
                                <p className="text-xl font-black text-slate-900 tracking-tight">
                                    {loading ? "..." : (kpi.format ? kpi.format(Number(kpi.value)) : kpi.value)}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Row 1: Leads Trend & Status */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-8 border-none bg-white shadow-sm rounded-lg">
                    <CardHeader className="p-8 pb-0">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-blue-600" /> Leads Growth – Last 7 Days
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData?.leadsTrend} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#F8FAFC', border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                                        cursor={{ stroke: '#2563EB', strokeWidth: 1 }}
                                    />
                                    <Line type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={4} dot={{ r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-4 border-none bg-white shadow-sm rounded-lg">
                    <CardHeader className="p-8 pb-0">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-slate-900" /> Lead Status Breakdown
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 pt-0">
                        <div className="h-[300px] w-full mt-4 flex items-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData?.leadStatus}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={90}
                                        paddingAngle={4}
                                        dataKey="value"
                                        onClick={(data: any) => handleSegmentClick("status", data?.name || "all")}
                                        className="cursor-pointer outline-none"
                                    >
                                        {chartData?.leadStatus.map((_: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} strokeWidth={0} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', fontSize: '10px' }} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', paddingTop: '20px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Row 2: Revenue & Course Enrollment */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-8 border-none bg-white shadow-sm rounded-lg">
                    <CardHeader className="p-8 pb-0">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> Monthly Revenue Overview
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData?.monthlyRevenue} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94A3B8' }} tickFormatter={(val) => `₹${val / 1000}k`} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '10px' }}
                                        cursor={{ fill: '#F8FAFC' }}
                                    />
                                    <Bar dataKey="value" fill="#0F766E" radius={[6, 6, 0, 0]} barSize={45} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-4 border-none bg-white shadow-sm rounded-lg">
                    <CardHeader className="p-8 pb-0">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-amber-600" /> Top Performing Programs
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="h-[300px] w-full mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData?.coursePerformance} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                                    <XAxis type="number" hide />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 9, fontWeight: 900, fill: '#475569' }}
                                        width={60}
                                    />
                                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', fontSize: '10px' }} />
                                    <Bar
                                        dataKey="value"
                                        fill="#D97706"
                                        radius={[0, 4, 4, 0]}
                                        barSize={18}
                                        onClick={(data: any) => handleSegmentClick("course", data?.name || "all")}
                                        className="cursor-pointer"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                            <div className="mt-4 border-t border-slate-50 pt-4">
                                <p className="text-[9px] font-medium text-slate-400 italic">Sorted by total verified enrollments per academic cycle.</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Row 3: Payment Mode Distribution */}
            <Card className="border-none bg-white shadow-sm rounded-lg">
                <CardHeader className="p-10 pb-0">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-slate-400" /> Payment Mode Split
                        </CardTitle>
                        <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest bg-slate-50 text-slate-500 border-slate-100 px-3 py-1">Financial Analysis</Badge>
                    </div>
                </CardHeader>
                <CardContent className="p-10 flex flex-col md:flex-row items-center gap-12">
                    <div className="h-[250px] w-full md:w-[40%] flex items-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData?.paymentModes}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={8}
                                    dataKey="value"
                                >
                                    {chartData?.paymentModes.map((_: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} strokeWidth={0} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 flex-1">
                        {chartData?.paymentModes.map((mode: any, i: number) => (
                            <div key={i} className="space-y-2 border-l-2 pl-4" style={{ borderColor: PALETTE[i % PALETTE.length] }}>
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{mode.name}</p>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-black text-slate-900">{mode.value}%</span>
                                    <span className="text-[10px] font-bold text-slate-300">Share</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
