import { jsPDF } from "jspdf";
import { GrievanceAnalysis } from "@/types";

export function generateGrievancePDF(item: GrievanceAnalysis) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 18;

  // Header banner
  doc.setFillColor(11, 19, 43); // Navy 900
  doc.rect(0, 0, pageWidth, 28, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("JanSuno AI - Citizen Grievance Dossier", 14, 13);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Powered by Sarvam AI Sovereign Indic Intelligence Engine", 14, 20);

  y = 36;
  doc.setTextColor(30, 41, 59);

  // Metadata Row
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(`Reference ID: ${item.id}`, 14, y);
  doc.text(`Date: ${new Date(item.created_at).toLocaleDateString()}`, 130, y);
  y += 7;

  doc.text(`Department: ${item.department}`, 14, y);
  doc.text(`Priority: ${item.priority} (Severity: ${item.severity_score}/100)`, 130, y);
  y += 7;

  doc.text(`Category: ${item.category}`, 14, y);
  doc.text(`Location: ${item.location || "Unspecified"}`, 130, y);
  y += 10;

  // Separator line
  doc.setDrawColor(226, 232, 240);
  doc.line(14, y, pageWidth - 14, y);
  y += 7;

  // Section 1: AI Analysis & Priority Reason
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(2, 132, 199); // Primary color
  doc.text("1. AI ASSESSMENT & TRIAGE", 14, y);
  y += 6;

  doc.setTextColor(51, 65, 85);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const summaryLines = doc.splitTextToSize(`Summary: ${item.summary}`, pageWidth - 28);
  doc.text(summaryLines, 14, y);
  y += summaryLines.length * 4.5 + 3;

  const reasonLines = doc.splitTextToSize(`Priority Justification: ${item.reason_for_priority}`, pageWidth - 28);
  doc.text(reasonLines, 14, y);
  y += reasonLines.length * 4.5 + 3;

  const actionLines = doc.splitTextToSize(`Recommended Action: ${item.recommended_action}`, pageWidth - 28);
  doc.text(actionLines, 14, y);
  y += actionLines.length * 4.5 + 7;

  // Section 2: Original Complaint
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(2, 132, 199);
  doc.text("2. CITIZEN'S ORIGINAL SUBMISSION", 14, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const origLines = doc.splitTextToSize(`"${item.original_complaint}"`, pageWidth - 28);
  doc.text(origLines, 14, y);
  y += origLines.length * 4.5 + 8;

  // Section 3: Formal Grievance Letter
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(2, 132, 199);
  doc.text("3. OFFICIAL FORMAL PETITION", 14, y);
  y += 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  const subjLines = doc.splitTextToSize(`Subject: ${item.formal_subject}`, pageWidth - 28);
  doc.text(subjLines, 14, y);
  y += subjLines.length * 4.5 + 3;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(51, 65, 85);
  const letterLines = doc.splitTextToSize(item.formal_complaint, pageWidth - 28);

  // If letter overflows page, handle page break
  for (const line of letterLines) {
    if (y > 275) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, 14, y);
    y += 4.5;
  }

  // Footer on last page
  y = Math.min(y + 8, 280);
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text("Official Citizen Grievance Dossier generated via JanSuno AI. Not an official filing until lodged with designated authorities.", 14, 288);

  doc.save(`JanSuno_Grievance_${item.id}.pdf`);
}

