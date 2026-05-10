import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Transaction, LedgerFile, ExchangeTransaction } from "./types";
import { Translations } from "./i18n";

function formatCurrency(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function exportToExcel(file: LedgerFile, t: Translations) {
  const rows = file.transactions.map((tx) => ({
    [t.colName]: tx.name,
    [t.colCategory]: tx.category,
    [t.colCurrency]: tx.currency,
    [t.colIncome]: tx.income,
    [t.colExpense]: tx.expense,
    [t.colProfit]: tx.profit,
    [t.colDate]: tx.date,
    [t.colDescription]: tx.description,
    [t.colDueDate]: tx.dueDate || "",
    [t.colPaid]: tx.isPaid ? t.yes : t.no,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, file.name.slice(0, 31));
  XLSX.writeFile(wb, `${file.name}.xlsx`);
}

export function exportToPDF(file: LedgerFile, t: Translations) {
  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(16);
  doc.text(file.name, 14, 15);
  doc.setFontSize(10);
  doc.text(`${t.exportedOn}: ${new Date().toLocaleDateString()}`, 14, 22);

  const totalIncome = file.transactions.reduce((s, tx) => s + tx.income, 0);
  const totalExpense = file.transactions.reduce((s, tx) => s + tx.expense, 0);
  const totalProfit = totalIncome - totalExpense;

  const head = [[
    t.colName,
    t.colCategory,
    t.colCurrency,
    t.colIncome,
    t.colExpense,
    t.colProfit,
    t.colDate,
    t.colDescription,
  ]];

  const body = file.transactions.map((tx) => [
    tx.name,
    tx.category,
    tx.currency,
    formatCurrency(tx.income),
    formatCurrency(tx.expense),
    formatCurrency(tx.profit),
    tx.date,
    tx.description,
  ]);

  body.push([
    t.total,
    "",
    "",
    formatCurrency(totalIncome),
    formatCurrency(totalExpense),
    formatCurrency(totalProfit),
    "",
    "",
  ]);

  autoTable(doc, {
    head,
    body,
    startY: 28,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [30, 140, 140] },
    foot: [],
  });

  doc.save(`${file.name}.pdf`);
}

export function exportExchangeToPDF(transactions: ExchangeTransaction[], t: Translations): boolean {
  if (transactions.length === 0) return false;

  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(16);
  doc.text(t.exchangeLedger, 14, 15);
  doc.setFontSize(10);
  doc.text(`${t.exportedOn}: ${new Date().toLocaleDateString()}`, 14, 22);

  const totalBuyIRR = transactions.filter((tx) => tx.type === "buy").reduce((s, tx) => s + tx.totalIRR, 0);
  const totalSellIRR = transactions.filter((tx) => tx.type === "sell").reduce((s, tx) => s + tx.totalIRR, 0);

  const head = [[
    t.exColDate,
    t.exColCustomer,
    t.exColType,
    t.exColCurrency,
    t.exColAmount,
    t.exColRate,
    t.exColTotalIRR,
    t.exColPaymentStatus,
    t.colDescription,
  ]];

  const body = transactions.map((tx) => [
    tx.date,
    tx.customerName,
    tx.type === "buy" ? t.exBuy : t.exSell,
    tx.currency,
    formatCurrency(tx.amount),
    formatCurrency(tx.rate),
    formatCurrency(tx.totalIRR),
    tx.paymentStatus === "paid" ? t.exPaid : t.exUnpaid,
    tx.description,
  ]);

  body.push([
    t.total,
    "",
    "",
    "",
    "",
    `${t.exTotalBuy}: ${formatCurrency(totalBuyIRR)}`,
    `${t.exTotalSell}: ${formatCurrency(totalSellIRR)}`,
    "",
    "",
  ]);

  autoTable(doc, {
    head,
    body,
    startY: 28,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [30, 140, 140] },
    foot: [],
  });

  doc.save("exchange-ledger.pdf");
  return true;
}

export function exportExchangeToExcel(transactions: ExchangeTransaction[], t: Translations): boolean {
  if (transactions.length === 0) return false;

  const rows = transactions.map((tx) => ({
    [t.exColDate]: tx.date,
    [t.exColCustomer]: tx.customerName,
    [t.exColType]: tx.type === "buy" ? t.exBuy : t.exSell,
    [t.exColCurrency]: tx.currency,
    [t.exColAmount]: tx.amount,
    [t.exColRate]: tx.rate,
    [t.exColTotalIRR]: tx.totalIRR,
    [t.exColPaymentStatus]: tx.paymentStatus === "paid" ? t.exPaid : t.exUnpaid,
    [t.colDescription]: tx.description,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Exchange");
  XLSX.writeFile(wb, "exchange-ledger.xlsx");
  return true;
}
