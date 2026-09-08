import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Exports data to a CSV file and triggers download.
 * @param filename Name of the file (without extension)
 * @param headers Array of header strings
 * @param data Array of row arrays (matching headers)
 */
export function exportToCSV(filename: string, headers: string[], data: (string | number)[][]) {
  const csvContent = [
    headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
    ...data.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if ((navigator as any).msSaveBlob) {
    // IE 10+
    (navigator as any).msSaveBlob(blob, `${filename}.csv`);
  } else {
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

/**
 * Exports data to a PDF file using jsPDF and jspdf-autotable.
 * @param filename Name of the file (without extension)
 * @param title Title text to display at the top of the PDF
 * @param headers Array of header strings
 * @param data Array of row arrays (matching headers)
 */
export function exportToPDF(filename: string, title: string, headers: string[], data: (string | number)[][]) {
  const doc = new jsPDF({ orientation: 'landscape' });
  
  // Add Title
  doc.setFontSize(18);
  doc.text(title, 14, 22);
  
  // Add Date
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
  
  // Add Table
  autoTable(doc, {
    startY: 36,
    head: [headers],
    body: data,
    theme: 'grid',
    headStyles: { fillColor: [230, 164, 94] }, // Using the gold color roughly
    styles: { fontSize: 10, cellPadding: 3 },
  });
  
  doc.save(`${filename}.pdf`);
}
