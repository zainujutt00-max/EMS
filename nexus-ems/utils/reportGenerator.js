import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate, formatCurrency } from './helpers';

export const generateMonthlyReport = (
  user,
  attendance,
  leaves,
  salaryRecord
) => {
  const doc = new jsPDF();
  const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

  // --- Header ---
  doc.setFillColor(13, 148, 136); // Primary-600
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text("Nexus EMS", 14, 20);
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text("Monthly Performance & Salary Report", 14, 30);
  
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 160, 30);

  // --- Employee Details ---
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text("Employee Details", 14, 50);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Name: ${user.firstName} ${user.lastName}`, 14, 60);
  doc.text(`ID: ${user._id}`, 14, 66);
  doc.text(`Designation: ${user.designation || 'N/A'}`, 14, 72);
  doc.text(`Department ID: ${user.departmentId || 'N/A'}`, 100, 60);
  doc.text(`Report Period: ${currentMonth}`, 100, 66);

  let finalY = 80;

  // --- Financial Overview ---
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text("Financial Overview", 14, finalY);
  finalY += 5;

  // Calculate financials if no record exists
  const baseSalary = user.salary;
  // If we have a record, use it, otherwise estimate
  const deductions = salaryRecord ? salaryRecord.deductions : 0;
  const netSalary = salaryRecord ? salaryRecord.netSalary : baseSalary;
  const status = salaryRecord ? salaryRecord.status : 'ESTIMATED';

  // Deduction Reason Logic (Simplified)
  let deductionReason = "None";
  if (deductions > 0) {
     const absentDays = attendance.filter(a => a.status === 'ABSENT').length;
     deductionReason = `Unpaid Leaves / Absences (${absentDays} days)`;
  }

  autoTable(doc, {
    startY: finalY,
    head: [['Description', 'Details', 'Amount']],
    body: [
      ['Basic Monthly Salary', 'Fixed Base Pay', formatCurrency(baseSalary / 12)], // Monthly portion
      ['Deductions', deductionReason, `-${formatCurrency(deductions)}`],
      ['Net Payable', `Status: ${status}`, { content: formatCurrency(netSalary / 12), styles: { fontStyle: 'bold' } }],
    ],
    theme: 'grid',
    headStyles: { fillColor: [20, 184, 166] },
    columnStyles: {
      0: { cellWidth: 60 },
      2: { halign: 'right' }
    }
  });

  // @ts-ignore
  finalY = doc.lastAutoTable.finalY + 15;

  // --- Attendance Summary ---
  doc.text("Attendance Summary", 14, finalY);
  finalY += 5;

  const daysPresent = attendance.filter(a => a.status === 'PRESENT').length;
  const daysAbsent = attendance.filter(a => a.status === 'ABSENT').length;
  const halfDays = attendance.filter(a => a.status === 'HALF_DAY').length;

  autoTable(doc, {
    startY: finalY,
    head: [['Metric', 'Count']],
    body: [
      ['Days Present', daysPresent],
      ['Days Absent', daysAbsent],
      ['Half Days', halfDays],
      ['Total Recorded Days', attendance.length],
    ],
    theme: 'striped',
    headStyles: { fillColor: [99, 102, 241] }, // Indigo
    columnStyles: { 0: { cellWidth: 100 } }
  });

  // @ts-ignore
  finalY = doc.lastAutoTable.finalY + 15;

  // --- Leave History ---
  doc.text("Leave History (This Month)", 14, finalY);
  finalY += 5;

  const leaveRows = leaves.map(l => [
    formatDate(l.appliedOn),
    l.type,
    `${formatDate(l.startDate)} - ${formatDate(l.endDate)}`,
    l.status
  ]);

  if (leaveRows.length === 0) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text("No leaves taken this month.", 14, finalY + 10);
  } else {
    autoTable(doc, {
      startY: finalY,
      head: [['Applied On', 'Type', 'Duration', 'Status']],
      body: leaveRows,
      theme: 'grid',
      headStyles: { fillColor: [245, 158, 11] }, // Amber
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for(let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text('Nexus Employee Management System - Confidential Report', 14, 285);
    doc.text(`Page ${i} of ${pageCount}`, 190, 285, { align: 'right' });
  }

  doc.save(`Nexus_Report_${user.firstName}_${currentMonth}.pdf`);
};
