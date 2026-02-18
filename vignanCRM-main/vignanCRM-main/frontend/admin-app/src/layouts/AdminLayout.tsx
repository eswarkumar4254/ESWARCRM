import { Outlet } from "react-router-dom"
import { Sidebar } from "../components/Sidebar"
import {
    Search,
    Bell,
    ShieldCheck,
    ChevronDown,
    Globe
} from "lucide-react"
import { useAuth } from "../store/AuthContext"
import { cn } from "../lib/utils"

export function AdminLayout() {
    const { user, isSuperAdmin } = useAuth()

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-20 bg-white border-b border-gray-200 sticky top-0 z-30 px-8 flex items-center justify-between">
                    <div className="flex-1 max-w-xl">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-gray-700 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search (Cmd + K)"
                                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 pl-10 pr-4 text-sm font-medium text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-gray-300 focus:border-gray-300 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden lg:flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
                            <Globe className="h-3.5 w-3.5 text-gray-500" />
                            <span className="text-[10px] font-semibold uppercase text-gray-600 tracking-wider">Region: Guntur</span>
                        </div>

                        <div className="flex items-center gap-3">
                            <button className="h-10 w-10 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500 relative transition-colors">
                                <Bell className="h-5 w-5" />
                                <span className="absolute top-2 right-2 h-2 w-2 bg-gray-400 rounded-full border-2 border-white" />
                            </button>

                            <div className="h-8 w-px bg-gray-200 mx-2" />

                            <div className="flex items-center gap-3 pl-2">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-semibold text-gray-900 leading-none">{user?.name}</p>
                                    <div className="flex items-center justify-end gap-1 mt-1">
                                        <span className="text-[9px] uppercase font-semibold px-1.5 py-0.5 rounded bg-gray-200 text-gray-600">
                                            {user?.role.replace('_', ' ')}
                                        </span>
                                        <ShieldCheck className="h-3 w-3 text-gray-500" />
                                    </div>
                                </div>
                                <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center text-gray-700 font-semibold">
                                    {user?.name.charAt(0)}
                                </div>
                                <ChevronDown className="h-4 w-4 text-gray-500" />
                            </div>
                        </div>
                    </div>
                </header>

                <main className="p-8 pb-20">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
