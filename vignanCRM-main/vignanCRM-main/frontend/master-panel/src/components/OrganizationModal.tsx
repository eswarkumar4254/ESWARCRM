import { useState, useEffect } from "react"
import { X, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { fetchWithAuth } from "../lib/api"

type Organization = {
    id?: number
    name: string
    official_email: string
    domain: string | null
    status: string
}

type Props = {
    org?: Organization | null
    onClose: () => void
    onSuccess: () => void
}

export function OrganizationModal({ org, onClose, onSuccess }: Props) {
    const [formData, setFormData] = useState({
        name: "",
        official_email: "",
        domain: "",
        status: "active",
    })
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (org) {
            setFormData({
                name: org.name,
                official_email: org.official_email,
                domain: org.domain || "",
                status: org.status,
            })
        }
    }, [org])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.name || !formData.official_email) {
            toast.error("Name and Email are required")
            return
        }

        setLoading(true)
        try {
            const url = org ? `/api/master/organizations/${org.id}` : "/api/master/organizations"
            const method = org ? "PATCH" : "POST"

            const body = {
                ...formData,
                domain: formData.domain || null
            }

            const res = await fetchWithAuth(url, {
                method,
                body: JSON.stringify(body),
            })

            if (!res.ok) {
                const data = await res.json().catch(() => ({}))
                toast.error(data.detail || "Operation failed")
                return
            }

            toast.success(org ? "Organization updated" : "Organization created")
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
                        {org ? "Edit Organization" : "Add Organization"}
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Organization Name
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                            placeholder="e.g. Acme Corp"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Official Email
                        </label>
                        <input
                            type="email"
                            value={formData.official_email}
                            onChange={e => setFormData({ ...formData, official_email: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                            placeholder="admin@acme.com"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Domain (Optional)
                        </label>
                        <input
                            type="text"
                            value={formData.domain}
                            onChange={e => setFormData({ ...formData, domain: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                            placeholder="acme.com"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Status
                        </label>
                        <select
                            value={formData.status}
                            onChange={e => setFormData({ ...formData, status: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:ring-2 focus:ring-blue-600 outline-none"
                        >
                            <option value="active">Active</option>
                            <option value="suspended">Suspended</option>
                        </select>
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
                            {org ? "Update" : "Create"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
