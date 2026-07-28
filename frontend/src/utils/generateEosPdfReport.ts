import jsPDF from 'jspdf';
import { ShiftRecordItem } from '../context/ShiftContext';

export interface EosPdfData {
  shiftRecord: ShiftRecordItem;
  stationName?: string;
  stationId?: string;
  equipmentId?: string;
  stockEntry?: number;
  stockRemaining?: number;
}

/**
 * Programmatically generates an authentic CMRL End Of Shift Report thermal receipt PDF
 * matching exact reference layout, section breakdowns, dashed dividers, and monospace font styling.
 */
export const generateEosPdfReport = (data: EosPdfData) => {
  const {
    shiftRecord,
    stationName = 'KOYAMBEDU',
    stationId = '24',
    equipmentId = '4240105',
    stockEntry = 800,
    stockRemaining = 600,
  } = data;

  const t = shiftRecord.txns;

  // Calculate Subtotals & Totals
  const saleCashCount = t.issueSvCash.count + t.topUpSvCash.count;
  const saleCashAmount = t.issueSvCash.amount + t.topUpSvCash.amount;

  const replCashCount = t.cardReplacementCash.count;
  const replCashAmount = t.cardReplacementCash.amount;

  const saleNonCashCount = t.issueSvNonCash.count + t.topUpSvNonCash.count;
  const saleNonCashAmount = t.issueSvNonCash.amount + t.topUpSvNonCash.amount;

  const replNonCashCount = t.cardReplacementNonCash.count;
  const replNonCashAmount = t.cardReplacementNonCash.amount;

  const adjCount = t.cardAdjustment.count;
  const adjAmount = t.cardAdjustment.amount;

  const totalCashAmount = saleCashAmount + replCashAmount;
  const totalNonCashAmount = saleNonCashAmount + replNonCashAmount;
  const shiftTotalAmount = totalCashAmount + totalNonCashAmount;

  // Initialize jsPDF in portrait mode with narrow thermal slip page size (80mm width)
  const doc = new jsPDF({
    unit: 'mm',
    format: [80, 260],
  });

  doc.setFont('courier', 'bold');
  let y = 10;
  const margin = 5;
  const pageWidth = 70; // Printable width

  const drawDivider = () => {
    doc.setFontSize(8);
    doc.text('------------------------------------------', margin, y);
    y += 4;
  };

  const drawCenterText = (text: string, fontSize = 9) => {
    doc.setFontSize(fontSize);
    const textWidth = (doc.getStringUnitWidth(text) * fontSize) / 2.83465;
    const x = margin + (pageWidth - textWidth) / 2;
    doc.text(text, Math.max(margin, x), y);
    y += 4.5;
  };

  const drawRow = (left: string, mid: string, right: string) => {
    doc.setFontSize(8);
    doc.text(left.substring(0, 18), margin, y);
    doc.text(mid.padStart(6, ' '), margin + 35, y);
    doc.text(right.padStart(10, ' '), margin + 50, y);
    y += 4;
  };

  const drawKeyValue = (key: string, value: string) => {
    doc.setFontSize(8);
    doc.text(key, margin, y);
    doc.text(value, margin + 40, y);
    y += 4;
  };

  // Header Section
  drawDivider();
  drawCenterText('End Of Shift Report', 10);
  drawDivider();

  doc.setFontSize(8);
  doc.text(`Station Name : ${stationName}`, margin, y); y += 4;
  doc.text(`Station ID : ${stationId} Equipment ID: ${equipmentId}`, margin, y); y += 4;
  doc.text(`Operator ID : ${shiftRecord.operatorId}    Shift ID : ${shiftRecord.shiftId}`, margin, y); y += 4;
  doc.text(`Shift Start Date: ${shiftRecord.shiftStart}`, margin, y); y += 4;
  doc.text(`Shift End Date: ${shiftRecord.shiftEnd === 'Active' ? 'Active / Current' : shiftRecord.shiftEnd}`, margin, y); y += 4;

  drawDivider();
  drawCenterText('Stock', 9);
  drawKeyValue('Card Stock Entry', stockEntry.toString());
  drawKeyValue('Card Stock Remaining', stockRemaining.toString());

  drawDivider();
  drawCenterText('CASH', 9);
  drawDivider();
  drawCenterText('(A) Sale Transaction', 8.5);
  doc.text('Transaction             Count      Amount', margin, y); y += 4;
  drawRow('Card Issued', t.issueSvCash.count.toString(), t.issueSvCash.amount.toFixed(1));
  drawRow('Topup', t.topUpSvCash.count.toString(), t.topUpSvCash.amount.toFixed(1));
  drawRow('Total', saleCashCount.toString(), saleCashAmount.toFixed(1));

  drawDivider();
  drawCenterText('(B) Replacements', 8.5);
  doc.text('Transaction             Count      Amount', margin, y); y += 4;
  drawRow('Card Replacement', replCashCount.toString(), replCashAmount.toFixed(1));
  drawRow('Total', replCashCount.toString(), replCashAmount.toFixed(1));

  drawDivider();
  drawCenterText('NON-CASH', 9);
  drawDivider();
  drawCenterText('(C) Sale Transaction', 8.5);
  doc.text('Transaction             Count      Amount', margin, y); y += 4;
  drawRow('Card Issued', t.issueSvNonCash.count.toString(), t.issueSvNonCash.amount.toFixed(1));
  drawRow('Topup (By Card)', t.topUpSvNonCash.count.toString(), t.topUpSvNonCash.amount.toFixed(1));
  drawRow('Topup (By UPI)', '0', '0.0');
  drawRow('Total', saleNonCashCount.toString(), saleNonCashAmount.toFixed(1));

  drawDivider();
  drawCenterText('(D) Replacements', 8.5);
  doc.text('Transaction             Count      Amount', margin, y); y += 4;
  drawRow('Card Replacement', replNonCashCount.toString(), replNonCashAmount.toFixed(1));
  drawRow('Total', replNonCashCount.toString(), replNonCashAmount.toFixed(1));

  drawDivider();
  drawCenterText('NCMC Card', 9);
  drawDivider();
  drawCenterText('(E) Adjustments', 8.5);
  doc.text('Transaction             Count      Amount', margin, y); y += 4;
  drawRow('Card Adjustment', adjCount.toString(), adjAmount.toFixed(1));
  drawRow('Total', adjCount.toString(), adjAmount.toFixed(1));

  drawDivider();
  drawCenterText('(F) Sale Transaction', 8.5);
  doc.text('Transaction             Count      Amount', margin, y); y += 4;
  drawRow('Trip Pass Issued', '0', '0.0');
  drawRow('Period Pass Issued', '0', '0.0');
  drawRow('Trip Pass Top up', '0', '0.0');
  drawRow('Period Pass Top up', '0', '0.0');
  drawRow('Total', '0', '0.0');

  drawDivider();
  drawCenterText('(G) Refunds', 8.5);
  doc.text('Transaction             Count      Amount', margin, y); y += 4;
  drawRow('TP Refund', '0', '0.0');
  drawRow('Total', '0', '0.0');

  drawDivider();
  drawCenterText('Summary', 9);
  doc.text('Transaction                        Amount', margin, y); y += 4;
  doc.text('Total Cash (A+B)', margin, y); doc.text(totalCashAmount.toFixed(1).padStart(10, ' '), margin + 50, y); y += 4;
  doc.text('Total Non-Cash (C+D)', margin, y); doc.text(totalNonCashAmount.toFixed(1).padStart(10, ' '), margin + 50, y); y += 4;
  doc.text('Shift Total (Total Cash +', margin, y); y += 4;
  doc.text('            Total Non-Cash)', margin, y); doc.text(shiftTotalAmount.toFixed(1).padStart(10, ' '), margin + 50, y); y += 4;
  drawDivider();

  // Save PDF file
  const filename = `CMRL_EOS_Report_Shift_${shiftRecord.shiftId}.pdf`;
  doc.save(filename);
};
