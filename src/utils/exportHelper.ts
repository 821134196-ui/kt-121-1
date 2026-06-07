import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import type { CalculationResult } from '@/models/calculation';

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportToPDF(result: CalculationResult) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Greenhouse Gas Emission Report', pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Task: ${result.taskName}`, 14, 35);
  doc.text(`Period: ${result.period}`, 14, 42);
  doc.text(`Dimension: ${result.dimension} / ${result.dimensionValue}`, 14, 49);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Emission Summary', 14, 62);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  let y = 72;
  result.scopeBreakdown.forEach((s) => {
    doc.text(
      `${s.scope}: ${(s.co2e / 1000).toFixed(2)} t CO2e (${s.percentage.toFixed(1)}%)`,
      18,
      y,
    );
    y += 7;
  });

  y += 5;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total: ${(result.totalCo2e / 1000).toFixed(2)} t CO2e`, 14, y);

  y += 12;
  doc.setFontSize(14);
  doc.text('Uncertainty (Placeholder)', 14, y);
  y += 8;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `95% CI: ${(result.uncertainty.low / 1000).toFixed(2)} - ${(result.uncertainty.high / 1000).toFixed(2)} t CO2e`,
    18,
    y,
  );

  y += 12;
  doc.setFontSize(10);
  doc.text(`Generated at: ${new Date(result.generatedAt).toLocaleString()}`, 14, 280);

  const blob = doc.output('blob');
  downloadBlob(blob, `GHG-Report-${result.period}.pdf`);
}

export function exportToExcel(result: CalculationResult) {
  const wb = XLSX.utils.book_new();

  const summaryData = [
    ['GHG Emission Report'],
    ['Task Name', result.taskName],
    ['Period', result.period],
    ['Dimension', `${result.dimension} - ${result.dimensionValue}`],
    [],
    ['Scope Summary'],
    ['Scope', 'CO2e (kg)', 'CO2e (t)', 'Percentage (%)', 'CO2 (kg)', 'CH4 (kg)', 'N2O (kg)'],
    ...result.scopeBreakdown.map((s) => [
      s.scope,
      s.co2e.toFixed(2),
      (s.co2e / 1000).toFixed(3),
      s.percentage.toFixed(2),
      s.co2.toFixed(2),
      s.ch4.toFixed(4),
      s.n2o.toFixed(4),
    ]),
    [],
    ['Total CO2e (kg)', result.totalCo2e.toFixed(2)],
    ['Total CO2e (t)', (result.totalCo2e / 1000).toFixed(3)],
  ];
  const wsSum = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSum, 'Summary');

  const catData = [
    ['Category Breakdown'],
    ['Scope', 'Category', 'CO2e (kg)', 'CO2e (t)', 'Percentage (%)', 'Source Count'],
    ...result.categoryBreakdown.map((c) => [
      c.scope,
      c.category,
      c.co2e.toFixed(2),
      (c.co2e / 1000).toFixed(3),
      c.percentage.toFixed(2),
      c.sourceCount,
    ]),
  ];
  const wsCat = XLSX.utils.aoa_to_sheet(catData);
  XLSX.utils.book_append_sheet(wb, wsCat, 'Category');

  const srcData = [
    ['Source Breakdown'],
    ['Source ID', 'Source Name', 'Scope', 'Category', 'Activity Value', 'Unit', 'Factor', 'CO2e (kg)'],
    ...result.sourceBreakdown.map((s) => [
      s.sourceId,
      s.sourceName,
      s.scope,
      s.category,
      s.activityValue,
      s.activityUnit,
      s.emissionFactor,
      s.co2e.toFixed(2),
    ]),
  ];
  const wsSrc = XLSX.utils.aoa_to_sheet(srcData);
  XLSX.utils.book_append_sheet(wb, wsSrc, 'Sources');

  const trendData = [
    ['Trend'],
    ['Period', 'CO2e (kg)'],
    ...result.trend.map((t) => [t.period, t.value.toFixed(2)]),
  ];
  const wsTrend = XLSX.utils.aoa_to_sheet(trendData);
  XLSX.utils.book_append_sheet(wb, wsTrend, 'Trend');

  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([out], { type: 'application/octet-stream' });
  downloadBlob(blob, `GHG-Report-${result.period}.xlsx`);
}
