/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Plus, Search, FileText, Printer, CheckCircle, Receipt, X, DollarSign, Wallet, Percent, CreditCard, Landmark } from "lucide-react";
import { Bill, Patient } from "../types";

interface BillingViewProps {
  bills: Bill[];
  patients: Patient[];
  onAddBill: (bill: Bill) => void;
  onUpdatePaymentStatus: (billId: string, status: "Paid" | "Unpaid", method: string) => void;
  currentUser: { name: string; role: string };
  addSystemLog: (action: string, type: "info" | "success" | "warning" | "error") => void;
}

export default function BillingView({
  bills,
  patients,
  onAddBill,
  onUpdatePaymentStatus,
  currentUser,
  addSystemLog,
}: BillingViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Selected Patient Details
  const [patientId, setPatientId] = useState("");
  const [consultCharge, setConsultCharge] = useState("");
  const [medsCharge, setMedsCharge] = useState("");
  const [taxRate, setTaxRate] = useState("15"); // default 15% raw rate
  const [paymentStatus, setPaymentStatus] = useState<"Paid" | "Unpaid">("Paid");
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  const [validationError, setValidationError] = useState("");

  // Print view details panel
  const [selectedPrintBill, setSelectedPrintBill] = useState<Bill | null>(null);

  // Auto id assignment logic
  const nextBillId = useMemo(() => {
    if (bills.length === 0) return "BIL-001";
    const ids = bills.map((b) => {
      const match = b.id.match(/BIL-(\d+)/);
      return match ? parseInt(match[1]) : 0;
    });
    const max = Math.max(...ids);
    return `BIL-${String(max + 1).padStart(3, "0")}`;
  }, [bills]);

  // Recalculations summary fields
  const subTotalAmount = useMemo(() => {
    const cVal = parseFloat(consultCharge) || 0;
    const mVal = parseFloat(medsCharge) || 0;
    return cVal + mVal;
  }, [consultCharge, medsCharge]);

  const taxAmount = useMemo(() => {
    const rate = parseFloat(taxRate) || 0;
    return subTotalAmount * (rate / 100);
  }, [subTotalAmount, taxRate]);

  const grandTotalAmount = useMemo(() => {
    return subTotalAmount + taxAmount;
  }, [subTotalAmount, taxAmount]);

  const handleOpenForm = () => {
    setPatientId(patients[0]?.id || "");
    setConsultCharge("");
    setMedsCharge("");
    setTaxRate("15");
    setPaymentStatus("Paid");
    setPaymentMethod("Cash");
    setValidationError("");
    setIsFormOpen(true);
  };

  const handleCreateBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!patientId) {
      setValidationError("Please select a registered patient descriptor. Register one if roster is empty.");
      return;
    }
    const cCharge = parseFloat(consultCharge);
    if (!consultCharge || isNaN(cCharge) || cCharge < 0) {
      setValidationError("Please enter a valid Consultation Charge rate.");
      return;
    }
    const mCharge = parseFloat(medsCharge);
    if (!medsCharge || isNaN(mCharge) || mCharge < 0) {
      setValidationError("Please enter a valid Medicine Charge rate.");
      return;
    }

    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      setValidationError("Critical: Patient record not found.");
      return;
    }

    const freshBill: Bill = {
      id: nextBillId,
      patientId: patient.id,
      patientName: patient.name,
      date: new Date().toISOString().split("T")[0],
      consultationCharges: cCharge,
      medicineCharges: mCharge,
      taxRate: parseFloat(taxRate) || 15,
      taxAmount,
      totalAmount: grandTotalAmount,
      status: paymentStatus,
      paymentMethod,
    };

    onAddBill(freshBill);
    addSystemLog(`Generated transaction record ${freshBill.id} ($${freshBill.totalAmount.toFixed(2)}) for patient: ${freshBill.patientName}`, "success");
    setIsFormOpen(false);
  };

  const toggleInvoicePayment = (bill: Bill) => {
    const nextStatus = bill.status === "Paid" ? "Unpaid" : "Paid";
    onUpdatePaymentStatus(bill.id, nextStatus, bill.paymentMethod);
    addSystemLog(`Modified Invoice status of ledger: ${bill.id} to ${nextStatus}`, "info");
  };

  // Printing Service logic using Native standard browser Print modal
  const triggerNativePrint = () => {
    window.print();
  };

  // Search filter
  const filteredBills = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return bills;
    return bills.filter(
      (b) =>
        b.id.toLowerCase().includes(q) ||
        b.patientId.toLowerCase().includes(q) ||
        b.patientName.toLowerCase().includes(q) ||
        b.paymentMethod.toLowerCase().includes(q)
    );
  }, [bills, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-blue-500 selection:text-white" id="billing-view-root">
      {/* Printer media query elements */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #invoice-receipt-canvas, #invoice-receipt-canvas * {
            visibility: visible;
          }
          #invoice-receipt-canvas {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
        }
      `}</style>

      {/* Top search controls bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm" id="billing-tool-bar">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search billing records by Invoice ID, Patient ID, name or method..."
            className="w-full bg-slate-50 border border-slate-200 text-sm rounded-lg pl-9 pr-4 py-2 outline-none focus:bg-white focus:border-blue-500 text-slate-800"
            id="search-bill-input"
          />
        </div>

        <button
          onClick={handleOpenForm}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          id="generate-bill-btn"
        >
          <Receipt className="w-4 h-4" /> Generate Fresh Invoice
        </button>
      </div>

      {/* Invoice Dataset stream */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-sm overflow-hidden animate-fadein" id="billing-table-container">
        <div className="overflow-x-auto min-h-[300px]" id="bills-table-scroll-wrap">
          <table className="w-full text-left border-collapse text-xs mt-1" id="billing-invoices-table">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-bold tracking-wider text-[10px] uppercase">
                <th className="py-4 px-6 font-semibold">Invoice Ref</th>
                <th className="py-4 px-6 font-semibold">Patient Information</th>
                <th className="py-4 px-6 font-semibold">Billing Date</th>
                <th className="py-4 px-4 font-semibold text-right">Consultation Fees</th>
                <th className="py-4 px-4 font-semibold text-right">Pharmacy Fees</th>
                <th className="py-4 px-4 font-semibold text-right">Healthcare Tax</th>
                <th className="py-4 px-4 font-semibold text-right">Grand Total</th>
                <th className="py-4 px-4 font-semibold text-center">Status</th>
                <th className="py-4 px-6 font-semibold text-center">Prints Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 font-medium">
                    {searchQuery ? "No search matches found." : "No patient billing history recorded."}
                  </td>
                </tr>
              ) : (
                filteredBills.map((b) => {
                  let statusBadge = "bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100 transition-colors";
                  if (b.status === "Paid") statusBadge = "bg-green-50 text-green-700 border-green-100 hover:bg-green-100 transition-colors";

                  return (
                    <tr key={b.id} className="hover:bg-slate-50/50 transition-colors" id={`row-bill-${b.id}`}>
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-900">{b.id}</td>
                      <td className="py-3.5 px-6">
                        <div className="space-y-0.5">
                          <span className="font-semibold text-slate-800">{b.patientName}</span>
                          <span className="text-[10px] text-slate-400 font-mono font-medium block">
                            ID Ref: {b.patientId}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-600">{b.date}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600">${b.consultationCharges.toFixed(2)}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600">${b.medicineCharges.toFixed(2)}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-500">
                        ${b.taxAmount.toFixed(2)} <span className="text-[10px] text-slate-400">({b.taxRate}%)</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">${b.totalAmount.toFixed(2)}</td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => toggleInvoicePayment(b)}
                          className={`px-2.5 py-1 text-[9px] font-bold rounded-full border tracking-wide uppercase cursor-pointer ${statusBadge}`}
                          title={`Switch to ${b.status === "Paid" ? "Unpaid" : "Paid"}`}
                        >
                          {b.status}
                        </button>
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <button
                          onClick={() => setSelectedPrintBill(b)}
                          className="bg-slate-50 hover:bg-indigo-50 border border-slate-200 text-slate-600 hover:text-indigo-600 transition-all font-semibold px-3 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer select-none"
                          id={`btn-open-bill-${b.id}`}
                        >
                          <Printer className="w-3.5 h-3.5" /> Statement
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bill Generation overlay dynamic modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadein" id="bill-form-backdrop">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scaleup animate-duration-200" id="bill-form-block">
            {/* Header */}
            <div className="bg-slate-50 border-b border-slate-150 py-4 px-6 flex justify-between items-center">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Create Clinical Invoice [#{nextBillId}]
              </h4>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Inputs body */}
            <form onSubmit={handleCreateBillSubmit} className="p-6 space-y-4" id="bill-form-element">
              <div className="grid grid-cols-2 gap-4" id="bill-form-grid">
                {/* ID placeholder readonly */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Invoice ID Assigned
                  </label>
                  <input
                    type="text"
                    disabled
                    value={nextBillId}
                    className="w-full bg-slate-100/80 border border-slate-200 text-xs rounded-lg px-4 py-2 text-slate-500 font-mono font-bold"
                  />
                </div>

                {/* Patient lookup options */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Select Patient Roster
                  </label>
                  <select
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-indigo-500 text-slate-800 font-semibold"
                    id="bill-patient-select"
                  >
                    {patients.length === 0 ? (
                      <option value="">No patients indexed inside roster</option>
                    ) : (
                      patients.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.id})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Consultation charges */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block flex items-center gap-1 text-slate-600">
                    <DollarSign className="w-3 h-3 text-slate-400" /> Clinic Consultation Charge (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={consultCharge}
                    onChange={(e) => setConsultCharge(e.target.value)}
                    placeholder="e.g. 150.00"
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-indigo-500 text-slate-800 font-mono font-semibold"
                    id="bill-consult-field"
                  />
                </div>

                {/* Medicine Charges */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block flex items-center gap-1 text-slate-600">
                    <DollarSign className="w-3 h-3 text-slate-400" /> Medicine Expenses (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={medsCharge}
                    onChange={(e) => setMedsCharge(e.target.value)}
                    placeholder="e.g. 85.50"
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-indigo-500 text-slate-800 font-mono font-bold"
                    id="bill-meds-field"
                  />
                </div>

                {/* Tax assessment percentage slider / selector */}
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block flex items-center gap-1 text-slate-600">
                    <Percent className="w-3 h-3 text-slate-400" /> General Health Tax Rate
                  </label>
                  <select
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-indigo-500 text-slate-800 font-mono font-bold"
                    id="bill-tax-field"
                  >
                    <option value="0">0% (Tax Exempted)</option>
                    <option value="5">5% (Insurance standard)</option>
                    <option value="12">12% (Clinical standard)</option>
                    <option value="15">15% (Government default)</option>
                    <option value="20">20% (Urgent Care standard)</option>
                  </select>
                </div>

                {/* Paid/Unpaid parameters details selector */}
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Immediate Invoicing Status
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-indigo-500 text-slate-800 font-semibold"
                    id="bill-status-field"
                  >
                    <option value="Paid">Mark as Paid</option>
                    <option value="Unpaid">Unpaid / Deferred</option>
                  </select>
                </div>

                {/* Payment Method Option */}
                {paymentStatus === "Paid" && (
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                      Choose Payment Channels
                    </label>
                    <div className="grid grid-cols-3 gap-2" id="payment-methods-tabs">
                      {[
                        { name: "Cash", icon: Wallet },
                        { name: "Credit Card", icon: CreditCard },
                        { name: "Bank Transfer", icon: Landmark },
                      ].map((m) => {
                        const isSelected = paymentMethod === m.name;
                        const UIicon = m.icon;
                        return (
                          <button
                            key={m.name}
                            type="button"
                            onClick={() => setPaymentMethod(m.name)}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
                              isSelected
                                ? "bg-indigo-50 border-indigo-400 text-indigo-700 font-semibold"
                                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            <UIicon className="w-5 h-5 mb-1 text-inherit" />
                            <span className="text-[9px] uppercase tracking-wider">{m.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Ledger calculation dynamic updates preview card! */}
                <div className="col-span-2 bg-slate-50/70 border border-slate-200/50 p-4 rounded-xl space-y-2" id="live-ledger-card">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Transactional Ledger Preview (USD)
                  </span>
                  <div className="space-y-1.5 text-xs text-slate-600 font-medium">
                    <div className="flex justify-between">
                      <span>Services Subtotal:</span>
                      <span className="font-mono text-slate-700">${subTotalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Calculated Health Tax ({taxRate}%):</span>
                      <span className="font-mono text-slate-700">${taxAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200/80 pt-2 text-sm font-bold text-slate-900">
                      <span>Total Amount Due:</span>
                      <span className="font-mono text-indigo-700">${grandTotalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warnings notifications validation feedback */}
              {validationError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 text-xs px-4 py-3 rounded-lg leading-relaxed font-semibold">
                  {validationError}
                </div>
              )}

              {/* Submit footer blocks triggers */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel Escape
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
                  id="submit-bill-btn"
                >
                  Compile Clinical Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Structured Billing PDF Print Modal (Receipt Generator) */}
      {selectedPrintBill && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1.5px] flex items-center justify-center p-4 z-50 animate-fadein" id="print-modal-backdrop">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-scaleup py-2 flex flex-col justify-between max-h-[90vh]" id="print-modal-block">
            {/* Print Area Preview */}
            <div className="overflow-y-auto p-8 pr-12 styled-scrollbar" id="invoice-receipt-canvas">
              {/* Receipt Header Grid */}
              <div className="flex justify-between items-start border-b-2 border-slate-250 pb-6 mb-6">
                <div className="space-y-1.5 text-left">
                  <div className="inline-flex items-center justify-center bg-indigo-50 text-indigo-600 rounded-xl px-2.5 py-1 text-[11px] font-extrabold uppercase font-mono tracking-widest border border-indigo-100">
                    St. Gregory Hospital
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 tracking-tight font-sans">
                    ST. GREGORY MEDICAL CLINIC
                  </h4>
                  <p className="text-[10px] text-slate-400 leading-snug">
                    42 Commonwealth Avenue, Boston, MA &bull; Support: billing@stgregory.org
                  </p>
                </div>
                <div className="text-right space-y-1.5">
                  <span className="text-xs bg-slate-100 text-slate-500 font-bold tracking-widest uppercase font-mono px-2.5 py-1 rounded">
                    Invoice Statement
                  </span>
                  <p className="text-xs font-mono font-bold text-slate-950 block pt-1.5">
                    Ref: {selectedPrintBill.id}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Issue Date: {selectedPrintBill.date}
                  </p>
                </div>
              </div>

              {/* Patient details block summary */}
              <div className="grid grid-cols-2 gap-6 bg-slate-50/70 border border-slate-100 p-4.5 rounded-xl text-xs text-slate-700 leading-relaxed font-semibold mb-6" id="receipt-patient-details">
                <div className="space-y-1">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Billed Clinical Patient
                  </span>
                  <p className="font-bold text-sm text-slate-900">{selectedPrintBill.patientName}</p>
                  <p className="font-mono text-[10px] text-slate-400">ID Reference: {selectedPrintBill.patientId}</p>
                </div>
                <div className="space-y-1 text-right">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">
                    Invoicing Parameters
                  </span>
                  <p className="font-bold text-slate-800">
                    Status: <span className={selectedPrintBill.status === "Paid" ? "text-green-600 font-extrabold" : "text-rose-500 font-extrabold"}>{selectedPrintBill.status.toUpperCase()}</span>
                  </p>
                  {selectedPrintBill.status === "Paid" && (
                    <p className="text-[10px] text-slate-500">Channel: {selectedPrintBill.paymentMethod}</p>
                  )}
                </div>
              </div>

              {/* Invoiced medical assets listings */}
              <div className="space-y-4 mb-8" id="receipt-items-table">
                <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  Service / Supply Log Itemization
                </span>
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/60 font-bold border-b border-slate-200 text-slate-500 text-[10px] uppercase">
                      <th className="py-2.5 px-4 font-bold">Clinical Action Service Description</th>
                      <th className="py-2.5 px-4 text-right font-bold w-[120px]">Charge Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    <tr>
                      <td className="py-3 px-4">Routine General Medical Consultation & Doctor Assessment fees</td>
                      <td className="py-3 px-4 text-right font-mono text-slate-800 font-semibold">${selectedPrintBill.consultationCharges.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4">Prescribed Pharmaceutical Drugs & Clinical Pharmacy Dispensing costs</td>
                      <td className="py-3 px-4 text-right font-mono text-slate-800 font-semibold">${selectedPrintBill.medicineCharges.toFixed(2)}</td>
                    </tr>
                    {/* Calculations summary row totals */}
                    <tr className="font-semibold text-slate-650 bg-slate-55/30 border-t-2 border-slate-150">
                      <td className="py-2.5 px-4 text-right">Services Net Subtotal:</td>
                      <td className="py-2.5 px-4 text-right font-mono">${(selectedPrintBill.consultationCharges + selectedPrintBill.medicineCharges).toFixed(2)}</td>
                    </tr>
                    <tr className="font-semibold text-slate-650">
                      <td className="py-2.5 px-4 text-right">Healthcare Excise Tax ({selectedPrintBill.taxRate}%):</td>
                      <td className="py-2.5 px-4 text-right font-mono">${selectedPrintBill.taxAmount.toFixed(2)}</td>
                    </tr>
                    <tr className="font-bold text-slate-900 border-t border-slate-200 pt-2 text-sm">
                      <td className="py-3 px-4 text-right text-indigo-700">GRAND TOTAL AMORTIZED INVOICED:</td>
                      <td className="py-3 px-4 text-right font-mono text-indigo-800 border-b border-indigo-200 bg-indigo-50/30 font-extrabold">${selectedPrintBill.totalAmount.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Disclaimer footer */}
              <div className="text-center text-[10px] text-slate-400 leading-relaxed max-w-sm mx-auto border-t border-slate-100 pt-6">
                This is an official computer-compiled clinical statement receipt. For insurance verification coordinate with our desk.<br />
                <span className="font-semibold text-slate-500">St. Gregory Hospital clinical administration terminals system.</span>
              </div>
            </div>

            {/* Print overlay controls footer */}
            <div className="flex justify-between items-center px-8 py-4 bg-slate-50 border-t border-slate-150 rounded-b-2xl" id="print-modal-controls-footer">
              <span className="text-[10px] font-semibold text-slate-500 uppercase flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" /> PDF Statement view
              </span>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedPrintBill(null)}
                  className="bg-slate-200/80 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                >
                  Close panel
                </button>
                <button
                  type="button"
                  onClick={triggerNativePrint}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-extrabold shadow-md active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                  id="receipt-do-print-btn"
                >
                  <Printer className="w-4 h-4 text-white" /> Trigger system Print / PDF Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
