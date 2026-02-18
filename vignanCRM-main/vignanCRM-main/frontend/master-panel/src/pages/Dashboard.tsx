import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Inbox, Building2, Users, Activity, LogOut, CheckCircle, XCircle, Loader2, KeyRound, Plus, Copy, Mail, Pencil, Trash2, Shield, LayoutDashboard, CreditCard, Settings, FileText, Flag, Lock } from "lucide-react"
import { toast } from "sonner"
import { fetchWithAuth, clearToken } from "../lib/api"
import { OrganizationModal } from "../components/OrganizationModal"
import { AdminModal } from "../components/AdminModal"

/** Sidebar IA: Dashboard, Organizations, Subscriptions & Billing, Access Control, Platform Configuration, Monitoring & Audit */
type Tab =
  | "dashboard"
  | "organizations"
  | "organizations_create"
  | "subscriptions"
  | "subscriptions_orgs"
  | "billing_logs"
  | "access_requests"
  | "access_admins"
  | "access_tokens"
  | "config_workflow"
  | "config_flags"
  | "config_gateway"
  | "monitor_usage"
  | "monitor_security"
  | "monitor_system"

const SIDEBAR_SECTIONS: { title: string; items: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] }[] = [
  {
    title: "Dashboard",
    items: [{ id: "dashboard", label: "Platform Overview", icon: LayoutDashboard }],
  },
  {
    title: "Organizations",
    items: [
      { id: "organizations", label: "All Organizations", icon: Building2 },
      { id: "organizations_create", label: "Create Organization", icon: Plus },
    ],
  },
  {
    title: "Subscriptions & Billing",
    items: [
      { id: "subscriptions", label: "Plans & Pricing", icon: CreditCard },
      { id: "subscriptions_orgs", label: "Organization Subscriptions", icon: Building2 },
      { id: "billing_logs", label: "Billing Logs", icon: FileText },
    ],
  },
  {
    title: "Access Control",
    items: [
      { id: "access_requests", label: "Admin Requests", icon: Inbox },
      { id: "access_admins", label: "Admin Provisioning", icon: Users },
      { id: "access_tokens", label: "Access Tokens", icon: KeyRound },
    ],
  },
  {
    title: "Platform Configuration",
    items: [
      { id: "config_workflow", label: "Global Workflow Settings", icon: Settings },
      { id: "config_flags", label: "Feature Flags", icon: Flag },
      { id: "config_gateway", label: "Payment Gateway Settings", icon: Lock },
    ],
  },
  {
    title: "Monitoring & Audit",
    items: [
      { id: "monitor_usage", label: "Platform Usage Logs", icon: Activity },
      { id: "monitor_security", label: "Security Logs", icon: Shield },
      { id: "monitor_system", label: "System Activity Logs", icon: Activity },
    ],
  },
]

export function Dashboard() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>("dashboard")

  const handleLogout = () => {
    clearToken()
    navigate("/login", { replace: true })
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-200 font-sans">
      <aside className="w-full md:w-64 flex-none bg-slate-900 border-r border-slate-800 flex flex-col h-auto md:h-screen sticky top-0 z-20 overflow-y-auto">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg tracking-tight">Master Panel</h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Platform Owner</p>
          </div>
        </div>
        <nav className="p-4 flex-1 space-y-6">
          {SIDEBAR_SECTIONS.map((section) => (
            <div key={section.title}>
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">{section.title}</p>
              <div className="space-y-0.5">
                {section.items.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-left text-sm font-medium transition-all duration-200 ${tab === id
                      ? "bg-blue-600/10 text-blue-400 border border-blue-600/20 shadow-sm"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                      }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${tab === id ? "text-blue-400" : "text-slate-500"}`} />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 text-sm font-medium transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden relative bg-slate-950">
        <div className="h-full overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {tab === "dashboard" && <DashboardOverviewTab />}
            {(tab === "organizations" || tab === "organizations_create") && <OrganizationsTab defaultOpenCreate={tab === "organizations_create"} />}
            {(tab === "subscriptions" || tab === "billing_logs") && <PlaceholderTab title={tab === "subscriptions" ? "Plans & Pricing" : "Billing Logs"} message="Configure plans and view billing records here. Coming soon." />}
            {tab === "subscriptions_orgs" && <SubscriptionsOrgsTab />}
            {tab === "access_requests" && <RequestsTab />}
            {tab === "access_admins" && <AdminsTab />}
            {tab === "access_tokens" && <TokensTab />}
            {(tab === "config_workflow" || tab === "config_flags" || tab === "config_gateway") && (
              <PlaceholderTab
                title={tab === "config_workflow" ? "Global Workflow Settings" : tab === "config_flags" ? "Feature Flags" : "Global Payment Gateway Settings"}
                message="Platform configuration. Coming soon."
              />
            )}
            {tab === "monitor_usage" && <UsageTab />}
            {(tab === "monitor_security" || tab === "monitor_system") && (
              <PlaceholderTab title={tab === "monitor_security" ? "Security Logs" : "System Activity Logs"} message="Audit and system activity. Coming soon." />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

function PlaceholderTab({ title, message }: { title: string; message: string }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-1">{title}</h2>
      <p className="text-slate-400 text-sm mb-6">{message}</p>
      <div className="rounded-xl border border-slate-800 bg-slate-900/30 p-12 text-center text-slate-500">
        <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-sm">This section is under development.</p>
      </div>
    </div>
  )
}

function DashboardOverviewTab() {
  const [orgs, setOrgs] = useState<unknown[]>([])
  const [requests, setRequests] = useState<unknown[]>([])
  const [usageCount, setUsageCount] = useState(0)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetchWithAuth("/api/master/organizations").then((r) => (r.ok ? r.json() : [])),
      fetchWithAuth("/api/master/requests").then((r) => (r.ok ? r.json() : [])),
      fetchWithAuth("/api/master/usage?limit=5").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([o, r, u]) => {
        if (cancelled) return
        setOrgs(Array.isArray(o) ? o : [])
        setRequests(Array.isArray(r) ? r : [])
        setUsageCount(Array.isArray(u) ? u.length : 0)
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])
  if (loading) return <div className="flex items-center gap-2 text-slate-400 py-12 justify-center"><Loader2 className="h-5 w-5 animate-spin" /> Loading...</div>
  const pendingRequests = Array.isArray(requests) ? requests.filter((r) => (r as { status?: string }).status === "pending") : []
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-1">Platform Overview</h2>
      <p className="text-slate-400 text-sm mb-6">Tenant activity and subscription health at a glance.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Organizations</p>
          <p className="text-2xl font-bold text-white">{orgs.length}</p>
          <p className="text-slate-400 text-xs mt-1">Active tenants</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Pending Requests</p>
          <p className="text-2xl font-bold text-white">{pendingRequests.length}</p>
          <p className="text-slate-400 text-xs mt-1">Awaiting approval</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Usage Logs</p>
          <p className="text-2xl font-bold text-white">{usageCount}</p>
          <p className="text-slate-400 text-xs mt-1">See Monitoring</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Subscription Health</p>
          <p className="text-2xl font-bold text-emerald-400">OK</p>
          <p className="text-slate-400 text-xs mt-1">Per-org in Subscriptions</p>
        </div>
      </div>
    </div>
  )
}

function SubscriptionsOrgsTab() {
  const [list, setList] = useState<Array<{ id: number; name: string; official_email: string; status: string; subscription_status?: string; subscription_plan?: string | null; subscription_expires_at?: string | null }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let cancelled = false
    fetchWithAuth("/api/master/organizations")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => { if (!cancelled) setList(Array.isArray(data) ? data : []) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])
  if (loading) return <div className="flex items-center gap-2 text-slate-400 py-12 justify-center"><Loader2 className="h-5 w-5 animate-spin" /> Loading...</div>
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-1">Organization Subscriptions</h2>
      <p className="text-slate-400 text-sm mb-6">Subscription status and plan per organization.</p>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider text-xs">
            <tr>
              <th className="text-left p-4">Organization</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Subscription</th>
              <th className="text-left p-4">Plan</th>
              <th className="text-left p-4">Expires</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {list.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-500">No organizations.</td></tr>}
            {list.map((o) => (
              <tr key={o.id} className="hover:bg-slate-800/30">
                <td className="p-4 font-medium text-white">{o.name}</td>
                <td className="p-4">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${o.status === "active" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>{o.status}</span>
                </td>
                <td className="p-4 text-slate-300">{o.subscription_status ?? "active"}</td>
                <td className="p-4 text-slate-400">{o.subscription_plan ?? "—"}</td>
                <td className="p-4 text-slate-500">{o.subscription_expires_at ? new Date(o.subscription_expires_at).toLocaleDateString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function RequestsTab() {
  const [list, setList] = useState<Array<{ id: number; organization_name: string; official_email: string; status: string; requested_at: string | null }>>([])
  const [loading, setLoading] = useState(true)
  const [reviewing, setReviewing] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
      ; (async () => {
        const res = await fetchWithAuth("/api/master/requests")
        if (!res.ok || cancelled) return
        const data = await res.json()
        if (!cancelled) setList(Array.isArray(data) ? data : [])
      })().finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  const review = async (id: number, status: "approved" | "rejected") => {
    setReviewing(id)
    try {
      const res = await fetchWithAuth(`/api/master/requests/${id}/review`, {
        method: "POST",
        body: JSON.stringify({ status, notes: null }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        toast.error(err.detail || "Failed")
        return
      }
      setList((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
      toast.success(status === "approved" ? "Approved. First admin created." : "Rejected.")
    } catch {
      toast.error("Request failed")
    } finally {
      setReviewing(null)
    }
  }

  if (loading) return <div className="flex items-center gap-2 text-slate-400 py-12 justify-center"><Loader2 className="h-5 w-5 animate-spin" /> Loading requests...</div>

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-1">Access Requests</h2>
        <p className="text-slate-400 text-sm">Manage incoming admin access requests from organizations.</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider text-xs">
              <tr>
                <th className="text-left p-4">Organization</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Requested</th>
                <th className="text-right p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {list.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">No pending requests found.</td></tr>
              )}
              {list.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 font-medium text-white">{r.organization_name}</td>
                  <td className="p-4 text-slate-300">{r.official_email}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${r.status === "pending" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      r.status === "approved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                        "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500">{r.requested_at ? new Date(r.requested_at).toLocaleDateString() : ""}</td>
                  <td className="p-4 text-right">
                    {r.status === "pending" && (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => review(r.id, "approved")}
                          disabled={reviewing === r.id}
                          className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-emerald-500 transition-colors disabled:opacity-50"
                          title="Approve"
                        >
                          <CheckCircle className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => review(r.id, "rejected")}
                          disabled={reviewing === r.id}
                          className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors disabled:opacity-50"
                          title="Reject"
                        >
                          <XCircle className="h-5 w-5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function OrganizationsTab({ defaultOpenCreate = false }: { defaultOpenCreate?: boolean }) {
  const [list, setList] = useState<Array<{ id: number; name: string; official_email: string; domain: string | null; status: string; created_at: string | null }>>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(defaultOpenCreate)
  const [editingOrg, setEditingOrg] = useState<any>(null)

  const load = () => {
    setLoading(true)
    fetchWithAuth("/api/master/organizations")
      .then(res => res.ok ? res.json() : [])
      .then(data => setList(Array.isArray(data) ? data : []))
      .catch(() => { })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure? This will delete the organization and all its admins.")) return
    try {
      const res = await fetchWithAuth(`/api/master/organizations/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed")
      toast.success("Organization deleted")
      load()
    } catch {
      toast.error("Delete failed")
    }
  }

  if (loading && list.length === 0) return <div className="flex items-center gap-2 text-slate-400 py-12 justify-center"><Loader2 className="h-5 w-5 animate-spin" /> Loading organizations...</div>

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Organizations</h2>
          <p className="text-slate-400 text-sm">Manage registered organizations and their status.</p>
        </div>
        <button
          onClick={() => { setEditingOrg(null); setModalOpen(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-sm transition-all shadow-lg shadow-blue-900/20"
        >
          <Plus className="h-4 w-4" /> Add Organization
        </button>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider text-xs">
              <tr>
                <th className="text-left p-4">Name</th>
                <th className="text-left p-4">Official Email</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Created</th>
                <th className="text-right p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {list.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-500">No organizations found.</td></tr>}
              {list.map((o) => (
                <tr key={o.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 font-medium text-white">{o.name}</td>
                  <td className="p-4 text-slate-300">{o.official_email}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${o.status === "active" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                      "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500">{o.created_at ? new Date(o.created_at).toLocaleDateString() : ""}</td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => { setEditingOrg(o); setModalOpen(true) }}
                        className="p-1.5 rounded-lg hover:bg-blue-500/10 text-blue-400 transition-colors"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(o.id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <OrganizationModal
          org={editingOrg}
          onClose={() => setModalOpen(false)}
          onSuccess={() => { setModalOpen(false); load() }}
        />
      )}
    </div>
  )
}

function AdminsTab() {
  const [list, setList] = useState<Array<{ id: number; organization_id: number; email: string; name: string | null; role: string; is_active: boolean; created_at: string | null }>>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState<any>(null)

  const load = () => {
    setLoading(true)
    fetchWithAuth("/api/master/admins")
      .then(res => res.ok ? res.json() : [])
      .then(data => setList(Array.isArray(data) ? data : []))
      .catch(() => { })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this admin?")) return
    try {
      const res = await fetchWithAuth(`/api/master/admins/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed")
      toast.success("Admin deleted")
      load()
    } catch {
      toast.error("Delete failed")
    }
  }

  if (loading && list.length === 0) return <div className="flex items-center gap-2 text-slate-400 py-12 justify-center"><Loader2 className="h-5 w-5 animate-spin" /> Loading admins...</div>

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Admin Users</h2>
          <p className="text-slate-400 text-sm">Manage administrative accounts across organizations.</p>
        </div>
        <button
          onClick={() => { setEditingAdmin(null); setModalOpen(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-sm transition-all shadow-lg shadow-blue-900/20"
        >
          <Plus className="h-4 w-4" /> Add Admin
        </button>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider text-xs">
              <tr>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Name</th>
                <th className="text-left p-4">Role</th>
                <th className="text-left p-4">Active</th>
                <th className="text-left p-4">Created</th>
                <th className="text-right p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {list.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-500">No admin users found.</td></tr>}
              {list.map((a) => (
                <tr key={a.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 font-medium text-white">{a.email}</td>
                  <td className="p-4 text-slate-300">{a.name ?? "—"}</td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                      {a.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex h-2 w-2 rounded-full mr-2 ${a.is_active ? "bg-emerald-500" : "bg-red-500"}`}></span>
                    {a.is_active ? "Yes" : "No"}
                  </td>
                  <td className="p-4 text-slate-500">{a.created_at ? new Date(a.created_at).toLocaleDateString() : ""}</td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => { setEditingAdmin(a); setModalOpen(true) }}
                        className="p-1.5 rounded-lg hover:bg-blue-500/10 text-blue-400 transition-colors"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(a.id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <AdminModal
          admin={editingAdmin}
          onClose={() => setModalOpen(false)}
          onSuccess={() => { setModalOpen(false); load() }}
        />
      )}
    </div>
  )
}

type TokenRow = {
  id: number
  token_key: string
  organization_name: string
  official_email: string
  notes: string | null
  is_used: boolean
  created_at: string | null
  used_at: string | null
}

function TokensTab() {
  const [list, setList] = useState<TokenRow[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [sendingId, setSendingId] = useState<number | null>(null)
  const [newToken, setNewToken] = useState<string | null>(null)
  const [form, setForm] = useState({ organization_name: "", official_email: "", notes: "" })

  const load = () => {
    setLoading(true)
    setErr(null)
    fetchWithAuth("/api/master/tokens")
      .then((res) => {
        if (res.status === 503) {
          setErr("Access tokens are only available when this backend is run in owner mode (OWNER_DATABASE_URL set).")
          return []
        }
        if (!res.ok) return []
        return res.json()
      })
      .then((data) => setList(Array.isArray(data) ? data : []))
      .catch(() => setErr("Failed to load tokens"))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const createToken = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.organization_name.trim() || !form.official_email.trim()) {
      toast.error("Organization name and official email are required")
      return
    }
    setCreating(true)
    setNewToken(null)
    try {
      const res = await fetchWithAuth("/api/master/tokens", {
        method: "POST",
        body: JSON.stringify({
          organization_name: form.organization_name.trim(),
          official_email: form.official_email.trim().toLowerCase(),
          notes: form.notes.trim() || null,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.detail || "Failed to create token")
        return
      }
      setNewToken(data.token_key)
      setForm({ organization_name: "", official_email: "", notes: "" })
      load()
      toast.success("Token created")
    } catch {
      toast.error("Request failed")
    } finally {
      setCreating(false)
    }
  }

  const copyToken = (token: string) => {
    navigator.clipboard.writeText(token)
    toast.success("Token copied")
  }

  const [sendToEmails, setSendToEmails] = useState<Record<number, string>>({})

  const sendTokenEmail = async (id: number, defaultEmail: string) => {
    const toEmail = (sendToEmails[id] ?? defaultEmail).trim()
    if (!toEmail || !toEmail.includes("@")) {
      toast.error("Enter a valid email")
      return
    }
    setSendingId(id)
    try {
      const res = await fetchWithAuth(`/api/master/tokens/${id}/send-email`, {
        method: "POST",
        body: JSON.stringify({ to_email: toEmail }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.detail || "Failed to send email")
        return
      }
      toast.success(data.message || `Sent to ${toEmail}`)
    } catch {
      toast.error("Request failed")
    } finally {
      setSendingId(null)
    }
  }

  const mask = (key: string) => (key.length > 8 ? key.slice(0, 4) + "…" + key.slice(-4) : "…")

  if (err) return <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">{err}</div>
  if (loading) return <div className="flex items-center gap-2 text-slate-400 py-12 justify-center"><Loader2 className="h-5 w-5 animate-spin" /> Loading tokens...</div>

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-1">Access Tokens</h2>
        <p className="text-slate-400 text-sm">Generate and manage access keys for organization onboarding.</p>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 mb-8 shadow-sm">
        <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Create New Token</h3>
        <form onSubmit={createToken} className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Organization Name</label>
            <input
              type="text"
              value={form.organization_name}
              onChange={(e) => setForm((f) => ({ ...f, organization_name: e.target.value }))}
              placeholder="e.g. Acme Corp"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:ring-2 focus:ring-blue-600 outline-none"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Official Email</label>
            <input
              type="email"
              value={form.official_email}
              onChange={(e) => setForm((f) => ({ ...f, official_email: e.target.value }))}
              placeholder="admin@acme.com"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:ring-2 focus:ring-blue-600 outline-none"
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium text-slate-500 mb-1.5">Notes (Optional)</label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Internal ref"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:ring-2 focus:ring-blue-600 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-500 disabled:opacity-50 transition-colors shadow-lg shadow-blue-900/20"
          >
            {creating ? "Creating..." : "Generate Token"}
          </button>
        </form>
      </div>

      {newToken && (
        <div className="mb-8 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2">
          <div>
            <p className="text-emerald-400 font-bold text-xs uppercase tracking-wider mb-1">New Token Generated</p>
            <code className="text-white font-mono text-sm">{newToken}</code>
          </div>
          <button onClick={() => copyToken(newToken)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 font-medium text-sm transition-colors">
            <Copy className="h-4 w-4" /> Copy
          </button>
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider text-xs">
              <tr>
                <th className="text-left p-4">Token Key</th>
                <th className="text-left p-4">Organization</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Used</th>
                <th className="text-left p-4">Created</th>
                <th className="text-right p-4">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {list.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-500">No tokens found.</td></tr>}
              {list.map((t) => (
                <tr key={t.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 font-mono text-slate-300 text-xs">{mask(t.token_key)}</td>
                  <td className="p-4 font-medium text-white">{t.organization_name}</td>
                  <td className="p-4 text-slate-300">{t.official_email}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${t.is_used ? "bg-slate-800 text-slate-400" : "bg-emerald-500/10 text-emerald-400"}`}>
                      {t.is_used ? "Used" : "Active"}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500">{t.created_at ? new Date(t.created_at).toLocaleDateString() : ""}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2 max-w-[250px] ml-auto">
                      <input
                        type="email"
                        placeholder={t.official_email}
                        value={sendToEmails[t.id] ?? ""}
                        onChange={(e) => setSendToEmails((prev) => ({ ...prev, [t.id]: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-blue-500 outline-none"
                      />
                      <button
                        onClick={() => sendTokenEmail(t.id, t.official_email)}
                        disabled={sendingId === t.id}
                        className="p-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 transition-colors"
                        title="Send via Email"
                      >
                        {sendingId === t.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function UsageTab() {
  const [list, setList] = useState<Array<{ id: number; user_type: string; user_id: number; organization_id: number | null; feature: string; action: string | null; metadata_json: string | null; created_at: string | null }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
      ; (async () => {
        const res = await fetchWithAuth("/api/master/usage?limit=100")
        if (!res.ok || cancelled) return
        const data = await res.json()
        if (!cancelled) setList(Array.isArray(data) ? data : [])
      })().finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  if (loading) return <div className="flex items-center gap-2 text-slate-400 py-12 justify-center"><Loader2 className="h-5 w-5 animate-spin" /> Loading logs...</div>

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-1">System Logs</h2>
        <p className="text-slate-400 text-sm">Recent activity and usage audit.</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-medium uppercase tracking-wider text-xs">
              <tr>
                <th className="text-left p-4">Timestamp</th>
                <th className="text-left p-4">User</th>
                <th className="text-left p-4">Context</th>
                <th className="text-left p-4">Activity</th>
                <th className="text-left p-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {list.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-500">No activity recorded.</td></tr>}
              {list.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 text-slate-500 font-mono text-xs">{u.created_at ? new Date(u.created_at).toLocaleString() : ""}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${u.user_type === "master" ? "bg-purple-500/20 text-purple-400" : "bg-blue-500/20 text-blue-400"}`}>
                        {u.user_type}
                      </span>
                      <span className="text-slate-300 text-xs">ID: {u.user_id}</span>
                    </div>
                  </td>
                  <td className="p-4 text-slate-400 text-xs">
                    {u.organization_id ? `Org #${u.organization_id}` : "System"}
                  </td>
                  <td className="p-4">
                    <span className="text-white font-medium">{u.feature}</span>
                    <span className="text-slate-500 mx-1">/</span>
                    <span className="text-slate-400">{u.action}</span>
                  </td>
                  <td className="p-4 text-xs text-slate-500 max-w-[200px] truncate" title={u.metadata_json || ""}>
                    {u.metadata_json ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

