import { useState, useEffect, useCallback } from "react"
import {
  BarChart3,
  Download,
  FileText,
  Users,
  CreditCard,
  TrendingUp,
  MapPin,
  Calendar,
  Filter,
  ArrowRight,
  Loader2,
  Table as TableIcon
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
import { toast } from "sonner"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { Input } from "../components/ui/Input"
import { Select } from "../components/ui/Select"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell
} from "../components/ui/Table"
import { Badge } from "../components/ui/Badge"
import { jsPDF } from "jspdf"
import "jspdf-autotable"

// Extending jsPDF with autotable types for TypeScript
declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

interface AnalyticsData {
  kpis: {
    totalLeads: number
    paymentsCompleted: number
    totalRevenue: number
    conversionRate: number
    averageRevenuePerStudent: number
    pendingPayments: number
  }
  funnel: Array<{ stage: string; count: number }>
  charts: {
    monthlyRevenue: Array<{ name: string; value: number }>
    dailyConversions: Array<{ name: string; value: number }>
    paymentModes: Array<{ name: string; value: number }>
    regionRevenue: Array<{ name: string; value: number }>
  }
  table: Array<{
    name: string
    course: string
    amount: number
    mode: string
    date: string
    status: string
    txid: string
  }>
}

const COLORS = ["#1E293B", "#2563EB", "#64748B", "#334155", "#0F766E", "#0891B2"]

export function Analytics() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    region: "all",
    course: "all"
  })

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    const queryParams = new URLSearchParams()
    if (filters.startDate) queryParams.append("start_date", filters.startDate)
    if (filters.endDate) queryParams.append("end_date", filters.endDate)
    if (filters.region !== "all") queryParams.append("region", filters.region)
    if (filters.course !== "all") queryParams.append("course", filters.course)

    const result = await adminFetchJson<AnalyticsData>(`/api/admin/detailed-stats?${queryParams.toString()}`)
    if (result.ok) {
      setData(result.data)
    } else {
      toast.error(result.error || "Failed to fetch analytics")
    }
    setLoading(false)
  }, [filters])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  const handleExportExcel = () => {
    if (!data) return
    const headers = ["Student Name", "Course", "Amount Paid", "Payment Mode", "Payment Date", "Status", "Transaction ID"]
    const csvContent = "\uFEFF" + [
      headers.join(","),
      ...data.table.map(row => [
        `"${row.name}"`,
        `"${row.course}"`,
        row.amount,
        `"${row.mode}"`,
        `"${new Date(row.date).toLocaleDateString()}"`,
        `"${row.status}"`,
        `"${row.txid}"`
      ].join(","))
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `revenue_report_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success("Excel report exported successfully")
  }

  const handleExportPDF = () => {
    if (!data) return
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text("Conversion & Revenue Analytics Report", 14, 22)
    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28)

    // Summary Table
    doc.autoTable({
      head: [['Total Leads', 'Completed Payments', 'Total Revenue', 'Conversion Rate']],
      body: [[
        data.kpis.totalLeads,
        data.kpis.paymentsCompleted,
        `INR ${data.kpis.totalRevenue.toLocaleString()}`,
        `${data.kpis.conversionRate}%`
      ]],
      startY: 35,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59] }
    })

    // Detailed Table
    doc.autoTable({
      head: [['Student Name', 'Course', 'Amount', 'Date', 'Status']],
      body: data.table.map(row => [
        row.name,
        row.course,
        row.amount.toLocaleString(),
        new Date(row.date).toLocaleDateString(),
        row.status
      ]),
      startY: (doc as any).lastAutoTable.finalY + 10,
      theme: 'striped',
      headStyles: { fillColor: [30, 41, 59] }
    })

    doc.save(`revenue_report_${new Date().toISOString().split('T')[0]}.pdf`)
    toast.success("PDF report exported successfully")
  }

  const formatCurrency = (val: number) => `₹ ${val.toLocaleString("en-IN")}`

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
        <p className="text-slate-400 font-medium uppercase tracking-[0.2em] text-xs">Provisioning Analytical Engines...</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 font-sans pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-primary" />
            Conversion & Revenue Analytics
          </h1>
          <p className="text-slate-500 font-medium mt-1 uppercase tracking-wider text-xs">Proprietary Enterprise Reporting Dashboard</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="gap-2 border-slate-200 uppercase text-[10px] font-black tracking-widest h-11"
            onClick={handleExportPDF}
          >
            <FileText className="h-4 w-4" /> Export PDF
          </Button>
          <Button
            variant="outline"
            className="gap-2 border-slate-200 uppercase text-[10px] font-black tracking-widest h-11"
            onClick={handleExportExcel}
          >
            <Download className="h-4 w-4" /> Export Excel
          </Button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: "Total Leads", value: data?.kpis.totalLeads, icon: Users },
          { label: "Payments", value: data?.kpis.paymentsCompleted, icon: CreditCard },
          { label: "Revenue", value: data?.kpis.totalRevenue, icon: TrendingUp, format: formatCurrency },
          { label: "Conversions", value: `${data?.kpis.conversionRate}%`, icon: TrendingUp },
          { label: "Avg. Revenue", value: data?.kpis.averageRevenuePerStudent, icon: CreditCard, format: formatCurrency },
          { label: "Pending", value: data?.kpis.pendingPayments, icon: Loader2 }
        ].map((kpi, i) => (
          <Card key={i} className="border-slate-100 shadow-sm rounded-xl hover:border-primary/20 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <kpi.icon className="h-5 w-5 text-slate-400" />
                <span className={`h-1.5 w-1.5 rounded-full ${i % 2 === 0 ? "bg-emerald-500" : "bg-primary"}`} />
              </div>
              <div className="mt-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{kpi.label}</p>
                <p className="text-xl font-black text-slate-900 mt-1">
                  {typeof kpi.value === 'number' && kpi.format ? kpi.format(kpi.value) : kpi.value ?? "—"}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters Section */}
      <Card className="border-slate-100 shadow-sm rounded-xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500">Global Parameters Filter</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Start Date</label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                className="h-11 border-slate-200 font-bold text-sm rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">End Date</label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                className="h-11 border-slate-200 font-bold text-sm rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Region / Campus</label>
              <Select
                value={filters.region}
                onChange={(e) => setFilters(prev => ({ ...prev, region: e.target.value }))}
                className="h-11 border-slate-200 font-bold text-sm rounded-lg"
                options={[
                  { label: "All Regions", value: "all" },
                  { label: "Guntur", value: "Guntur" },
                  { label: "Hyderabad", value: "Hyderabad" },
                  { label: "Vizag", value: "Vizag" }
                ]}
              />
            </div>
            <div className="flex items-end">
              <Button
                className="w-full h-11 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest text-[10px] rounded-lg shadow-xl shadow-slate-200"
                onClick={fetchAnalytics}
                disabled={loading}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <TrendingUp className="h-4 w-4 mr-2" />}
                Update Intelligence
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Graphs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Revenue Bar Chart */}
        <Card className="border-slate-100 shadow-sm rounded-xl">
          <CardHeader className="border-b border-slate-100 py-4">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Monthly Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.charts.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }} tickFormatter={(val) => `₹${val / 1000}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '10px' }}
                    cursor={{ fill: '#F1F5F9' }}
                  />
                  <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Daily Conversions Line Chart */}
        <Card className="border-slate-100 shadow-sm rounded-xl">
          <CardHeader className="border-b border-slate-100 py-4">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Daily Conversion Trajectory
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.charts.dailyConversions}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '10px' }}
                  />
                  <Line type="monotone" dataKey="value" stroke="#0F766E" strokeWidth={3} dot={{ r: 4, fill: '#0F766E', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Region Distribution Pie Chart */}
        <Card className="border-slate-100 shadow-sm rounded-xl">
          <CardHeader className="border-b border-slate-100 py-4">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Region-wise Revenue Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[300px] w-full mt-4 flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.charts.regionRevenue}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data?.charts.regionRevenue.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Admission Funnel Graph */}
        <Card className="border-slate-100 shadow-sm rounded-xl">
          <CardHeader className="border-b border-slate-100 py-4">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Admission Acquisition Funnel
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-4 py-4">
              {data?.funnel.map((step, i) => {
                const maxVal = data.kpis.totalLeads || 1
                const width = (step.count / maxVal) * 100
                return (
                  <div key={i} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 flex items-center gap-2">
                        <div className="h-4 w-4 rounded-full bg-slate-100 flex items-center justify-center text-[8px] border border-slate-200">{i + 1}</div>
                        {step.stage}
                      </span>
                      <span className="text-xs font-black text-slate-900">{step.count.toLocaleString()} <span className="text-[10px] text-slate-400 font-medium">({Math.round(width)}%)</span></span>
                    </div>
                    <div className="h-10 w-full bg-slate-50 rounded-lg overflow-hidden border border-slate-100 p-1 flex items-center">
                      <div
                        className="h-full bg-slate-900 rounded-md transition-all duration-1000 ease-out relative group-hover:bg-primary"
                        style={{ width: `${Math.max(width, 2)}%` }}
                      >
                        {i < data.funnel.length - 1 && (
                          <div className="absolute right-[-14px] top-1/2 -translate-y-1/2 z-10 hidden group-hover:block">
                            <ArrowRight className="h-4 w-4 text-primary" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Table Section */}
      <Card className="border-slate-100 shadow-sm rounded-[2rem] overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-black text-slate-900 tracking-tight">Financial Transaction Journal</CardTitle>
              <CardDescription className="text-slate-500 font-medium text-xs mt-1 uppercase tracking-widest">Real-time ledger of verified admission payments</CardDescription>
            </div>
            <div className="h-12 w-12 bg-white rounded-2xl border border-slate-100 flex items-center justify-center shadow-lg">
              <TableIcon className="h-6 w-6 text-primary" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50">
                <TableHead className="text-[10px] uppercase font-black tracking-widest pl-8">Student / Manifest</TableHead>
                <TableHead className="text-[10px] uppercase font-black tracking-widest">Instruction / Course</TableHead>
                <TableHead className="text-[10px] uppercase font-black tracking-widest">Valuation</TableHead>
                <TableHead className="text-[10px] uppercase font-black tracking-widest">Channel</TableHead>
                <TableHead className="text-[10px] uppercase font-black tracking-widest">Time Stamp</TableHead>
                <TableHead className="text-[10px] uppercase font-black tracking-widest pr-8 text-right">Verification</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.table.map((row, i) => (
                <TableRow key={i} className="group hover:bg-slate-50/30 transition-colors">
                  <TableCell className="pl-8">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-black group-hover:bg-primary group-hover:text-white transition-colors">
                        {row.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm tracking-tight">{row.name}</p>
                        <p className="text-[9px] text-slate-400 font-mono uppercase truncate w-24">{row.txid}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="inline-flex items-center px-2 py-1 rounded bg-slate-50 border border-slate-100 text-[10px] font-bold text-slate-600">
                      {row.course}
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-black text-slate-900">{formatCurrency(row.amount)}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-3 w-3 text-slate-400" />
                      <span className="text-xs font-bold text-slate-600">{row.mode}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-medium text-slate-500">{new Date(row.date).toLocaleDateString()} <span className="text-[9px] text-slate-300 ml-1">{new Date(row.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></p>
                  </TableCell>
                  <TableCell className="pr-8 text-right">
                    <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 font-black text-[8px] uppercase tracking-widest rounded-md px-2 py-1">
                      {row.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {(!data || data.table.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3 opacity-30">
                      <Loader2 className="h-8 w-8 text-slate-400" />
                      <p className="text-sm font-black uppercase tracking-widest text-slate-500">No Transaction Data Available</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
