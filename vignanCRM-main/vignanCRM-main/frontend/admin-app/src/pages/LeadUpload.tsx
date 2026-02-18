import { useState } from "react"
import {
    Upload,
    FileUp,
    X,
    Download,
    FileSpreadsheet,
    ShieldCheck,
    Users
} from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/Card"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"
import { adminFetch } from "../lib/api"

export function LeadUpload() {
    const navigate = useNavigate()
    const [file, setFile] = useState<File | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0]
        if (selectedFile) {
            if (selectedFile.name.endsWith('.csv') || selectedFile.name.endsWith('.xlsx')) {
                setFile(selectedFile)
            } else {
                toast.error("Invalid file type. Please upload a CSV or XLSX file.")
            }
        }
    }

    const handleUpload = async () => {
        if (!file) return
        setUploading(true)
        setUploadProgress(0)
        try {
            const formData = new FormData()
            formData.append("file", file)
            const res = await adminFetch("/bulk_leads", { method: "POST", body: formData })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) throw new Error(data?.detail || "Upload failed")
            setUploadProgress(100)
            toast.success(`Leads uploaded: ${data["Inserted count"] ?? 0} inserted, ${data["Skipped records"] ?? 0} skipped.`)
            setTimeout(() => navigate("/leads"), 1500)
        } catch (e: any) {
            toast.error(e?.message || "Upload failed")
        } finally {
            setUploading(false)
        }
    }

    const handleDownloadTemplate = () => {
        const headers = [
            "Telecaller Name",
            "Corporate Email",
            "Work Extension",
            "Initial Password",
            "Department ID",
            "Seniority Level"
        ]
        const csvContent = "\uFEFF" + headers.join(",")
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
        const link = document.createElement("a")
        const url = URL.createObjectURL(blob)
        link.setAttribute("href", url)
        link.setAttribute("download", "telecaller_template.csv")
        link.style.visibility = "hidden"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        toast.success("Template downloaded successfully")
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 font-sans">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <Users className="h-8 w-8 text-primary" />
                        Bulk Telecaller Intake
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">Onboard multiple admission telecallers to the LeadSense platform.</p>
                </div>
                <Button
                    variant="outline"
                    className="gap-2 border-slate-200 font-bold uppercase text-[10px] tracking-widest h-11 px-6 hover:bg-slate-50 transition-colors"
                    onClick={handleDownloadTemplate}
                >
                    <Download className="h-4 w-4" />
                    Telecaller Template
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 border-slate-200 shadow-sm overflow-hidden rounded-[2rem]">
                    <CardHeader className="border-b border-slate-100 bg-slate-50/50 p-8">
                        <CardTitle className="text-lg font-black text-slate-800">Deployment Console</CardTitle>
                        <CardDescription className="text-slate-500 font-medium tracking-tight">Select the batch file containing telecaller credentials and metadata.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div
                            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault()
                                setIsDragging(false)
                                const droppedFile = e.dataTransfer.files[0]
                                if (droppedFile && (droppedFile.name.endsWith('.csv') || droppedFile.name.endsWith('.xlsx'))) {
                                    setFile(droppedFile)
                                }
                            }}
                            className={`
                                relative border-2 border-dashed rounded-[2rem] p-16 transition-all duration-300
                                flex flex-col items-center justify-center gap-6
                                ${isDragging ? "border-primary bg-primary/5 scale-[0.98]" : "border-slate-200 hover:border-slate-300 bg-slate-50/50"}
                                ${file ? "border-emerald-500 bg-emerald-50/5" : ""}
                            `}
                        >
                            <input
                                type="file"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={handleFileChange}
                                accept=".csv,.xlsx"
                            />

                            <div className={`h-20 w-20 rounded-3xl flex items-center justify-center shadow-2xl transition-all duration-500 ${file ? "bg-emerald-500 rotate-0 scale-110" : "bg-white rotate-6"}`}>
                                {file ? <FileSpreadsheet className="text-white h-10 w-10" /> : <FileUp className="text-slate-400 h-10 w-10" />}
                            </div>

                            <div className="text-center">
                                {file ? (
                                    <div className="space-y-2">
                                        <p className="text-lg font-black text-slate-900 tracking-tight">{file.name}</p>
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
                                            <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest italic">Encrypted & Ready for Deployment</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <p className="text-sm font-black text-slate-900 tracking-tight">Drop Telecaller Manifest or Click to Navigate</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Institutional format: CSV / XLSX (Max 5MB)</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {uploading && (
                            <div className="mt-10 space-y-4">
                                <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                                    <span className="flex items-center gap-2">
                                        <div className="h-1 w-1 bg-primary rounded-full animate-ping" />
                                        Provisioning Infrastructure...
                                    </span>
                                    <span className="text-primary">{uploadProgress}%</span>
                                </div>
                                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-1 shadow-inner">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${uploadProgress}%` }}
                                        className="h-full bg-primary rounded-full shadow-[0_0_15px_rgba(37,99,235,0.3)]"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="mt-10 flex gap-4">
                            <Button
                                className="flex-1 h-14 rounded-2xl font-black uppercase text-xs tracking-[0.2em] gap-3 bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-2xl shadow-slate-300 disabled:opacity-50 disabled:shadow-none"
                                disabled={!file || uploading}
                                onClick={handleUpload}
                            >
                                <Upload className="h-4 w-4" />
                                {uploading ? "Synchronizing..." : "Initiate Deployment"}
                            </Button>
                            {file && !uploading && (
                                <Button
                                    variant="outline"
                                    className="h-14 w-14 rounded-2xl border-slate-200 text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-0 transition-all active:scale-95"
                                    onClick={() => setFile(null)}
                                >
                                    <X className="h-6 w-6" />
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card className="border-slate-200 shadow-sm rounded-[2rem] overflow-hidden">
                        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                            <CardTitle className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-black">Telecaller Validation Schema</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-2">
                            {[
                                { label: "Telecaller Name", req: true },
                                { label: "Corporate Email", req: true },
                                { label: "Work Extension", req: true },
                                { label: "Initial Password", req: true },
                                { label: "Department ID", req: false },
                                { label: "Seniority Level", req: false }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-black text-slate-300">{(i + 1).toString().padStart(2, '0')}</span>
                                        <span className="text-xs font-bold text-slate-600">{item.label}</span>
                                    </div>
                                    {item.req ? (
                                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50/80 text-[8px] font-black uppercase text-rose-500 border border-rose-100">
                                            <ShieldCheck className="h-3 w-3" /> Critical
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-[8px] font-black uppercase text-slate-400">
                                            Optional
                                        </div>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <div className="p-8 bg-slate-900 rounded-[2rem] text-white space-y-6 relative overflow-hidden group border border-white/5">
                        <div className="absolute top-[-20%] right-[-10%] p-12 opacity-[0.03] group-hover:scale-125 transition-transform duration-1000">
                            <ShieldCheck className="h-48 w-48 rotate-12" />
                        </div>
                        <div className="relative z-10 space-y-5">
                            <div className="h-12 w-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10 shadow-2xl">
                                <ShieldCheck className="text-accent h-7 w-7" />
                            </div>
                            <h4 className="font-black text-sm uppercase tracking-[0.2em] leading-tight">Enterprise Access <br /> Provisioning</h4>
                            <p className="text-[11px] text-slate-400 font-medium leading-relaxed uppercase tracking-tight opacity-80">
                                Provisioned telecallers are immediately granted restricted administrative nodes. All credentials must satisfy institutional entropy requirements.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
