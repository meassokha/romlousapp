import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

export function pdfFileName(f) {
  const who = (f.fullName || 'Applicant').trim().replace(/[^\w]+/g, '_').replace(/^_|_$/g, '')
  return `WingBank_Leasing_${who}_${f.appDate || new Date().toISOString().slice(0, 10)}.pdf`
}

// Captures each .page of the off-screen layout (browser text shaping keeps Khmer correct) into an A4 PDF.
export async function renderPdf(root) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const pages = [...root.querySelectorAll('.page')]
  for (let i = 0; i < pages.length; i++) {
    const canvas = await html2canvas(pages[i], { scale: 2.5, backgroundColor: '#fff', useCORS: true, logging: false, windowWidth: 794 })
    if (i) pdf.addPage()
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 210, 297, undefined, 'FAST')
    canvas.width = canvas.height = 0 // free memory on phones
  }
  return pdf.output('blob')
}
