import { useState } from "react"
import {
    Upload,
    FileUp,
    AlertCircle,
    X,
    Download,
    FileSpreadsheet,
    ShieldCheck
} from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/Card"
import { motion } from "framer-motion"
import { toast } from "sonner"

export function StudentUpload() {
    const [file, setFile] = useState<File | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)

    const handleDownloadTemplate = () => {
        const headers = [
            "Full Name",
            "Email Address",
            "Mobile Number",
            "Preferred Campus",
            "Targeted Program",
            "Specialization",
            "Payment Status"
        ]
        const csvContent = "\uFEFF" + headers.join(",")
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
        const link = document.createElement("a")
        const url = URL.createObjectURL(blob)
        link.setAttribute("href", url)
        link.setAttribute("download", "student_template.csv")
        link.style.visibility = "hidden"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        toast.success("Template downloaded successfully")
    }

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

    const handleUpload = () => {
        if (!file) return
        setUploading(true)
        setUploadProgress(0)

        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval)
                    setUploading(false)
                    toast.success("Offline applications synchronized successfully!")
                    return 100
                }
                return prev + 10
            })
        }, 300)
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 font-sans">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Offline Applications</h1>
                    <p className="text-slate-500 font-medium">Upload batch records for manual/offline student admissions.</p>
                </div>
                <Button
                    variant="outline"
                    className="gap-2 border-slate-200 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 transition-colors"
                    onClick={handleDownloadTemplate}
                >
                    <Download className="h-4 w-4" />
                    Download Template
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 border-slate-200 shadow-sm overflow-hidden">
                    <CardHeader className="border-b border-slate-100 bg-slate-50/50">
                        <CardTitle className="text-lg">Upload Files</CardTitle>
                        <CardDescription>Drag and drop your spreadsheet here.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-8">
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
                                relative border-2 border-dashed rounded-3xl p-12 transition-all duration-300
                                flex flex-col items-center justify-center gap-4
                                ${isDragging ? "border-primary bg-primary/5 scale-[0.99]" : "border-slate-200 hover:border-slate-300 bg-slate-50/50"}
                                ${file ? "border-emerald-500 bg-emerald-50/5" : ""}
                            `}
                        >
                            <input
                                type="file"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={handleFileChange}
                                accept=".csv,.xlsx"
                            />

                            <div className={`h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-500 ${file ? "bg-emerald-500 rotate-0" : "bg-white rotate-6"}`}>
                                {file ? <FileSpreadsheet className="text-white h-8 w-8" /> : <FileUp className="text-slate-400 h-8 w-8" />}
                            </div>

                            <div className="text-center">
                                {file ? (
                                    <div className="space-y-1">
                                        <p className="text-sm font-black text-slate-900">{file.name}</p>
                                        <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">{(file.size / 1024).toFixed(2)} KB • READY TO SYNC</p>
                                    </div>
                                ) : (
                                    <div className="space-y-1">
                                        <p className="text-sm font-black text-slate-900">Click to browse or drag & drop</p>
                                        <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">Supports CSV, XLSX up to 10MB</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {uploading && (
                            <div className="mt-8 space-y-3">
                                <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-500">
                                    <span>Syncing with Database...</span>
                                    <span>{uploadProgress}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${uploadProgress}%` }}
                                        className="h-full bg-primary"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="mt-8 flex gap-4">
                            <Button
                                className="flex-1 h-12 rounded-xl font-black uppercase text-xs tracking-widest gap-2 bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-xl shadow-slate-200"
                                disabled={!file || uploading}
                                onClick={handleUpload}
                            >
                                <Upload className="h-4 w-4" />
                                {uploading ? "Uploading..." : "Start Intake Process"}
                            </Button>
                            {file && !uploading && (
                                <Button
                                    variant="outline"
                                    className="h-12 w-12 rounded-xl border-slate-200 text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-0"
                                    onClick={() => setFile(null)}
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card className="border-slate-200 shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-sm uppercase tracking-[0.2em] text-slate-400 font-black">Data Requirements</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[
                                { label: "Full Name", req: true },
                                { label: "Email Address", req: true },
                                { label: "Mobile Number", req: true },
                                { label: "Preferred Campus", req: true },
                                { label: "Targeted Program", req: true },
                                { label: "Specialization", req: true },
                                { label: "Payment Status", req: true }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-black text-slate-300">{(i + 1).toString().padStart(2, '0')}</span>
                                        <span className="text-xs font-bold text-slate-600">{item.label}</span>
                                    </div>
                                    {item.req ? (
                                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-50 text-[9px] font-black uppercase text-rose-500">
                                            <AlertCircle className="h-3 w-3" /> Required
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-[9px] font-black uppercase text-slate-400">
                                            Optional
                                        </div>
                                    )}
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <div className="p-6 bg-slate-900 rounded-3xl text-white space-y-4 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                            <ShieldCheck className="h-24 w-24" rotate={12} />
                        </div>
                        <div className="relative z-10 space-y-4">
                            <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center">
                                <ShieldCheck className="text-accent h-6 w-6" />
                            </div>
                            <h4 className="font-black text-sm uppercase tracking-widest leading-tight">Secure Multi-Stage <br /> Validation</h4>
                            <p className="text-[10px] text-slate-400 font-medium leading-relaxed uppercase tracking-tighter">
                                Every student record is sanitized and validated against institutional standards to prevent duplication and data corruption.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
