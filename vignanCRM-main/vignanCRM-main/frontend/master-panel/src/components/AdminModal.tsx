import { useState, useEffect } from "react"
import { X, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { fetchWithAuth } from "../lib/api"

type Admin = {
    id?: number
    email: string
    name: string | null
    organization_id: number
    role: string
    is_active: boolean
}

type Props = {
    admin?: Admin | null
    orgId?: number | null // Required for creating new admin
    onClose: () => void
    onSuccess: () => void
}

export function AdminModal({ admin, orgId, onClose, onSuccess }: Props) {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        name: "",
        role: "SUPER_ADMIN",
        organization_id: "",
        is_active: true
    })
    const [loading, setLoading] = useState(false)
    const [orgs, setOrgs] = useState<Array<{ id: number, name: string }>>([])

    useEffect(() => {
        // Load organizations if not creating for a specific one or if editing to show name
        fetchWithAuth("/api/master/organizations")
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setOrgs(data)
            })
            .catch(() => { })

        if (admin) {
            setFormData({
                email: admin.email,
                password: "",
                name: admin.name || "",
                role: admin.role === "COUNSELLOR" ? "SUPER_ADMIN" : admin.role,
                organization_id: String(admin.organization_id),
                is_active: admin.is_active
            })
        } else if (orgId) {
            setFormData(prev => ({ ...prev, organization_id: String(orgId) }))
        }
    }, [admin, orgId])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.email || (!admin && !formData.password)) {
            toast.error("Email and Password are required")
            return
        }

        setLoading(true)
        try {
            const url = admin ? `/api/master/admins/${admin.id}` : "/api/master/admins"
            const method = admin ? "PATCH" : "POST"

            const body: any = {
                ...formData,
                organization_id: parseInt(formData.organization_id)
            }

            if (!body.password) delete body.password
            if (admin?.role === "COUNSELLOR") delete body.role

            const res = await fetchWithAuth(url, {
                method,
                body: JSON.stringify(body),
            })

            if (!res.ok) {
                const data = await res.json().catch(() => ({}))
                toast.error(data.detail || "Operation failed")
                return
            }

            toast.success(admin ? "Admin updated" : "Admin created")
            onSuccess()
        } catch {
            toast.error("Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-xl shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-slate-800">
                    <h3 className="text-lg font-bold text-white">
                        {admin ? "Edit Admin" : "Add New Admin"}
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {!admin && !orgId && (
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Organization
                            </label>
                            <select
                                value={formData.organization_id}
                                onChange={e => setFormData({ ...formData, organization_id: e.target.value })}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                                required
                            >
                                <option value="">Select Organization</option>
                                {orgs.map(o => (
                                    <option key={o.id} value={o.id}>{o.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                            placeholder="user@acme.com"
                            disabled={!!admin} // Prevent email change if desired, or allow if backend supports
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            {admin ? "New Password (blank to keep)" : "Password"}
                        </label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                            placeholder={admin ? "••••••••" : "Min 8 chars"}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Full Name
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                            placeholder="John Doe"
                        />
                    </div>

                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Role
                            </label>
                            <select
                                value={formData.role}
                                onChange={e => setFormData({ ...formData, role: e.target.value })}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                            >
                                <option value="SUPER_ADMIN">Super Admin</option>
                                {/* Counsellors are created only by Super Admin in the admin panel (Counsellor Accounts), not here. */}
                            </select>
                        </div>

                        {admin && (
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                                    Status
                                </label>
                                <select
                                    value={formData.is_active ? "active" : "inactive"}
                                    onChange={e => setFormData({ ...formData, is_active: e.target.value === "active" })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                            {admin ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
