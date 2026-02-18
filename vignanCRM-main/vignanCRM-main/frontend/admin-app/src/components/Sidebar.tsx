import { useNavigate, useLocation } from "react-router-dom"
import {
    LayoutDashboard,
    Users,
    FileText,
    CreditCard,
    LogOut,
    Upload,
    FileUp,
    ChevronRight,
    ShieldCheck,
    UserCircle,
    Library,
    BarChart3,
    Calendar,
    Tag,
    UserPlus,
} from "lucide-react"
import { cn } from "../lib/utils"
import { useAuth } from "../store/AuthContext"

/** Super Admin: full IA. Counsellor: task-oriented minimal IA. */
type NavItem = { path: string; label: string; icon: React.ComponentType<{ className?: string }>; roles: string[] }

/** Super Admin IA: Dashboard first, then Leads (All Leads, Bulk Upload), Applications, Payments, etc. */
const SUPER_ADMIN_SECTIONS: { title: string; items: NavItem[] }[] = [
    { title: "Main", items: [{ path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["SUPER_ADMIN"] }] },
    {
        title: "Leads",
        items: [
            { path: "/leads", label: "All Leads", icon: Users, roles: ["SUPER_ADMIN"] },
            { path: "/upload-leads", label: "Bulk Telecaller Upload", icon: FileUp, roles: ["SUPER_ADMIN"] },
        ],
    },
    {
        title: "Payments",
        items: [
            { path: "/payments", label: "Payments Dashboard & Ledger", icon: CreditCard, roles: ["SUPER_ADMIN"] },
            { path: "/coupons", label: "Coupon Codes", icon: Tag, roles: ["SUPER_ADMIN"] },
        ],
    },
    {
        title: "Applications",
        items: [
            { path: "/all-applications", label: "Applications Dashboard", icon: Library, roles: ["SUPER_ADMIN"] },
            { path: "/applications", label: "Online Applications", icon: FileText, roles: ["SUPER_ADMIN"] },
            { path: "/upload", label: "Offline Uploads", icon: Upload, roles: ["SUPER_ADMIN"] },
        ],
    },
    {
        title: "Counsellor Management",
        items: [
            { path: "/counsellors", label: "Counsellor Accounts", icon: Users, roles: ["SUPER_ADMIN"] },
            { path: "/assign-leads", label: "Assign to Leads", icon: UserPlus, roles: ["SUPER_ADMIN"] },
        ],
    },
    {
        title: "Analytics",
        items: [{ path: "/analytics", label: "Conversion & Revenue", icon: BarChart3, roles: ["SUPER_ADMIN"] }],
    },
]

/** Counsellor IA: task-oriented minimal nav */
const COUNSELLOR_SECTIONS: { title: string; items: NavItem[] }[] = [
    { title: "Main", items: [{ path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["COUNSELLOR"] }] },
    {
        title: "Leads",
        items: [{ path: "/leads", label: "All Leads", icon: Users, roles: ["COUNSELLOR"] }],
    },
    {
        title: "Payments",
        items: [
            { path: "/payments", label: "My Students Payments", icon: CreditCard, roles: ["COUNSELLOR"] },
            { path: "/coupons", label: "Coupon Codes", icon: Tag, roles: ["COUNSELLOR"] },
        ],
    },
    {
        title: "Applications",
        items: [{ path: "/all-applications", label: "My Student Applications", icon: Library, roles: ["COUNSELLOR"] }],
    },
    {
        title: "Follow-ups",
        items: [{ path: "/follow-ups", label: "Follow-up Scheduler", icon: Calendar, roles: ["COUNSELLOR"] }],
    },
]

export function Sidebar() {
    const navigate = useNavigate()
    const location = useLocation()
    const { user, logout, isSuperAdmin } = useAuth()
    const role = user?.role || "COUNSELLOR"
    const sections = role === "SUPER_ADMIN" ? SUPER_ADMIN_SECTIONS : COUNSELLOR_SECTIONS

    const handleLogout = () => {
        logout()
        navigate("/login")
    }

    return (
        <aside className="w-64 bg-white text-gray-600 flex flex-col h-screen sticky top-0 border-r border-gray-200 z-50 overflow-y-auto shadow-sm">
            <div className="p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="h-10 w-10 bg-gray-700 rounded-lg flex items-center justify-center">
                        <ShieldCheck className="text-white h-6 w-6" />
                    </div>
                    <div>
                        <h1 className="text-gray-900 font-bold text-xl tracking-tight">LeadSense</h1>
                        <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-500">
                            {isSuperAdmin ? "Admin" : "Counsellor"}
                        </p>
                    </div>
                </div>

                <nav className="space-y-5">
                    {sections.map((section) => {
                        const visibleItems = section.items.filter((i) => i.roles.includes(role))
                        if (visibleItems.length === 0) return null
                        return (
                            <div key={section.title}>
                                <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                    {section.title}
                                </p>
                                <div className="space-y-0.5">
                                    {visibleItems.map((item) => {
                                        const isActive = location.pathname === item.path
                                        return (
                                            <button
                                                key={`${item.path}-${item.label}`}
                                                onClick={() => navigate(item.path)}
                                                className={cn(
                                                    "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left text-sm font-medium transition-all duration-200 group relative",
                                                    isActive
                                                        ? "bg-gray-100 text-gray-900 border-l-2 border-gray-700"
                                                        : "hover:bg-gray-50 text-gray-600 hover:text-gray-900"
                                                )}
                                            >
                                                <item.icon
                                                    className={cn(
                                                        "h-5 w-5 shrink-0",
                                                        isActive ? "text-gray-700" : "text-gray-400 group-hover:text-gray-600"
                                                    )}
                                                />
                                                <span className="flex-1 truncate">{item.label}</span>
                                                {isActive && <ChevronRight className="h-4 w-4 text-gray-500" />}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        )
                    })}
                </nav>
            </div>

            <div className="mt-auto p-4 border-t border-gray-200 bg-gray-50">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-white border border-gray-200 mb-4">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <UserCircle className="h-6 w-6 text-gray-600" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                        <span className="text-[9px] uppercase font-semibold px-1.5 py-0.5 rounded bg-gray-200 text-gray-600 leading-none">
                            {isSuperAdmin ? "Super Admin" : "Counsellor"}
                        </span>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                >
                    <LogOut className="h-5 w-5" />
                    <span>Sign Out</span>
                </button>
            </div>
        </aside>
    )
}
