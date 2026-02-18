/**
 * Generate and download application/lead as PDF. Uses data from /api/admin/application-details/.
 * Accessible only when user is authenticated (call from admin/telecaller UI after auth).
 */
import jsPDF from "jspdf"

interface LeadData {
  id?: number
  studentName?: string
  email?: string
  phone?: string
  program?: string
  specialization?: string
  campus?: string
  applicationStatus?: string
  leadType?: string
}

interface PersonalData {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  dob?: string
  gender?: string
  category?: string
  parentPhone?: string
}

export function downloadApplicationPdf(lead: LeadData, personal: PersonalData | null, filename?: string): void {
  const doc = new jsPDF()
  const title = "Application / Lead Summary"
  doc.setFontSize(16)
  doc.text(title, 14, 20)
  doc.setFontSize(10)
  let y = 32
  const lineH = 7
  const push = (label: string, value: string) => {
    if (value) {
      doc.text(`${label}: ${value}`, 14, y)
      y += lineH
    }
  }
  push("Name", lead.studentName ?? "")
  push("Email", lead.email ?? "")
  push("Phone", lead.phone ?? "")
  push("Program", lead.program ?? "")
  push("Specialization", lead.specialization ?? "")
  push("Campus", lead.campus ?? "")
  push("Status", lead.applicationStatus ?? "")
  push("Type", lead.leadType ?? "")
  if (personal) {
    y += 4
    doc.setFontSize(12)
    doc.text("Personal details", 14, y)
    y += lineH
    doc.setFontSize(10)
    push("First name", personal.firstName ?? "")
    push("Last name", personal.lastName ?? "")
    push("DOB", personal.dob ?? "")
    push("Gender", personal.gender ?? "")
    push("Category", personal.category ?? "")
    push("Parent phone", personal.parentPhone ?? "")
  }
  const name = (lead.studentName || "application").replace(/\s+/g, "_").slice(0, 30)
  doc.save(filename || `Application_${name}_${lead.id ?? ""}.pdf`)
}
