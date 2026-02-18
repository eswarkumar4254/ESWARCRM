import { useNavigate } from "react-router-dom"
import { ShieldCheck, Users, ChevronRight, School } from "lucide-react"
import { motion } from "framer-motion"

export function Login() {
    const navigate = useNavigate()

    const portals = [
        {
            id: 'superadmin',
            title: 'Super Admin',
            desc: 'Manage institutional settings, user roles, financial reports, and system configurations.',
            icon: ShieldCheck,
            color: 'bg-blue-900',
            path: '/login/superadmin',
        },
        {
            id: 'counsellor',
            title: 'Counsellor',
            desc: 'Handle student inquiries, lead tracking, application follow-ups, and admissions coordination.',
            icon: Users,
            color: 'bg-emerald-700',
            path: '/login/counsellor',
        }
    ]

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 relative font-sans text-slate-800">
            {/* Soft decorative background elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100/50 rounded-full blur-3xl opacity-60" />
                <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-emerald-50/50 rounded-full blur-3xl opacity-60" />
            </div>

            <div className="w-full max-w-4xl z-10">
                <div className="text-center mb-12">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-slate-200 rounded-full mb-6 shadow-sm"
                    >
                        <School className="text-blue-900 h-4 w-4" />
                        <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">LeadSense Educational CRM</span>
                    </motion.div>
                    <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-3">
                        Admission Management Portal
                    </h1>
                    <p className="text-slate-500 font-medium text-lg">Select your role to continue</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
                    {portals.map((portal, idx) => (
                        <motion.div
                            key={portal.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            onClick={() => navigate(portal.path)}
                            className="group cursor-pointer bg-white rounded-2xl border border-slate-200 p-8 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden"
                        >
                            <div className={`absolute top-0 left-0 w-1 h-full ${portal.color}`} />

                            <div className="flex flex-col h-full items-center text-center">
                                <div className={`h-16 w-16 ${portal.color.replace('bg-', 'bg-opacity-10 bg-')} rounded-full flex items-center justify-center mb-6 text-${portal.color.replace('bg-', '')}`}>
                                    <portal.icon className={`h-8 w-8 ${portal.id === 'superadmin' ? 'text-blue-900' : 'text-emerald-700'}`} />
                                </div>

                                <h3 className="text-2xl font-bold text-slate-900 mb-3">{portal.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-grow">
                                    {portal.desc}
                                </p>

                                <button className="w-full py-3 px-6 bg-[#1E3A8A] text-white rounded-lg font-semibold text-sm hover:bg-blue-900 transition-colors flex items-center justify-center gap-2 group-hover:gap-3">
                                    Continue to Portal <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="mt-16 text-center border-t border-slate-200 pt-8">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                        © 2026 LeadSense Educational CRM | Secure Institutional Access
                    </p>
                </div>
            </div>
        </div>
    )
}
