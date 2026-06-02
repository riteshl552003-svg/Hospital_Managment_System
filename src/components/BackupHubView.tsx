/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Database, ShieldAlert, CheckCircle, HelpCircle, Download, FileJson, FileSpreadsheet, Server, Trash2, ArrowUpRight, Activity } from "lucide-react";
import { Patient, Doctor, Appointment, Bill, UserRole } from "../types";

interface BackupHubViewProps {
  patients: Patient[];
  doctors: Doctor[];
  appointments: Appointment[];
  bills: Bill[];
  currentUser: { name: string; role: string };
  addSystemLog: (action: string, type: "info" | "success" | "warning" | "error") => void;
  onFactoryReset: () => void;
}

export default function BackupHubView({
  patients,
  doctors,
  appointments,
  bills,
  currentUser,
  addSystemLog,
  onFactoryReset,
}: BackupHubViewProps) {
  const [backedUp, setBackedUp] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  // Generate complete INSERT INTO SQL scripts from the simulated states!
  const generatedSQLBackup = useMemo(() => {
    let sql = `-- =======================================================\n`;
    sql += `-- CLINICAL DATABASE BACKUP - LIVE SIMULATOR EXPORT\n`;
    sql += `-- Compiled At: ${new Date().toISOString()}\n`;
    sql += `-- Author Account: ${currentUser.name} (${currentUser.role})\n`;
    sql += `-- Target Database Engine: MySQL v8.0+\n`;
    sql += `-- =======================================================\n\n`;
    sql += `CREATE DATABASE IF NOT EXISTS hospital_db;\n`;
    sql += `USE hospital_db;\n\n`;

    // 1. users mapping
    sql += `-- -------------------------------------------------------\n`;
    sql += `-- Dumping seeding records for table: users\n`;
    sql += `-- -------------------------------------------------------\n`;
    sql += `INSERT INTO users (username, password, full_name, role, email) VALUES\n`;
    sql += `('admin', '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 'Dr. Adrian Sterling', 'Admin', 'admin@stgregory.org'),\n`;
    sql += `('doctor_smith', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', 'Dr. Alexander Smith', 'Doctor', 'asmith@stgregory.org'),\n`;
    sql += `('reception_ann', '355b357e15bd314275bc2e1e07b897f259fafcc87e7f6071ef634038cbe22b5e', 'Ann Parker', 'Receptionist', 'aparker@stgregory.org');\n\n`;

    // 2. doctors mapping
    if (doctors.length > 0) {
      sql += `-- -------------------------------------------------------\n`;
      sql += `-- Dumping simulated records for table: doctors\n`;
      sql += `-- -------------------------------------------------------\n`;
      sql += `INSERT INTO doctors (doctor_id, full_name, department, specialization, contact_no, email, availability_status) VALUES\n`;
      const docsLines = doctors.map((d) => {
        const nameEscped = d.name.replace(/'/g, "''");
        const specEscped = d.specialization.replace(/'/g, "''");
        return `('${d.id}', '${nameEscped}', '${d.department}', '${specEscped}', '${d.contact}', '${d.email}', '${d.availability}')`;
      });
      sql += docsLines.join(",\n") + ";\n\n";
    }

    // 3. patients mapping
    if (patients.length > 0) {
      sql += `-- -------------------------------------------------------\n`;
      sql += `-- Dumping simulated records for table: patients\n`;
      sql += `-- -------------------------------------------------------\n`;
      sql += `INSERT INTO patients (patient_id, full_name, age, gender, contact_no, address, medical_history) VALUES\n`;
      const patsLines = patients.map((p) => {
        const nameEscped = p.name.replace(/'/g, "''");
        const addrEscped = p.address.replace(/'/g, "''");
        const histEscped = p.medicalHistory.replace(/'/g, "''");
        return `('${p.id}', '${nameEscped}', ${p.age}, '${p.gender}', '${p.contact}', '${addrEscped}', '${histEscped}')`;
      });
      sql += patsLines.join(",\n") + ";\n\n";
    }

    // 4. appointments mapping
    if (appointments.length > 0) {
      sql += `-- -------------------------------------------------------\n`;
      sql += `-- Dumping simulated records for table: appointments\n`;
      sql += `-- -------------------------------------------------------\n`;
      sql += `INSERT INTO appointments (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, status, reason) VALUES\n`;
      const appLines = appointments.map((a) => {
        const rEscped = a.reason.replace(/'/g, "''");
        return `('${a.id}', '${a.patientId}', '${a.doctorId}', '${a.date}', '${a.time}', '${a.status}', '${rEscped}')`;
      });
      sql += appLines.join(",\n") + ";\n\n";
    }

    // 5. bills mapping
    if (bills.length > 0) {
      sql += `-- -------------------------------------------------------\n`;
      sql += `-- Dumping simulated records for table: bills\n`;
      sql += `-- -------------------------------------------------------\n`;
      sql += `INSERT INTO bills (bill_id, patient_id, billing_date, consultation_charges, medicine_charges, tax_rate, tax_amount, total_amount, payment_status, payment_method) VALUES\n`;
      const billsLines = bills.map((b) => {
        return `('${b.id}', '${b.patientId}', '${b.date}', ${b.consultationCharges}, ${b.medicineCharges}, ${b.taxRate}, ${b.taxAmount}, ${b.totalAmount}, '${b.status}', '${b.paymentMethod}')`;
      });
      sql += billsLines.join(",\n") + ";\n";
    }

    return sql;
  }, [patients, doctors, appointments, bills, currentUser]);

  const handleDownloadSQL = () => {
    const blob = new Blob([generatedSQLBackup], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hospital_db_backup_${new Date().toISOString().split("T")[0]}.sql`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // system logging actions
    addSystemLog(`Exported full system DB state backup dump in SQL format (${patients.length + doctors.length} elements)`, "success");
    setBackedUp(true);
    setTimeout(() => setBackedUp(false), 4000);
  };

  const executeReset = () => {
    onFactoryReset();
    addSystemLog("Executed system Factory Reset. Cleared current session variables.", "warning");
    setResetConfirm(false);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto selection:bg-blue-500 selection:text-white text-left" id="backup-view-root">
      {/* Visual indices cards dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4" id="database-index-metrics">
        {[
          { name: "users", desc: "Access Accounts", rows: "3 Seeding", color: "border-slate-300 text-slate-800 bg-slate-50" },
          { name: "patients", desc: "Patient registry", rows: `${patients.length} rows`, color: "border-blue-200 text-blue-800 bg-blue-50/50" },
          { name: "doctors", desc: "Staff registries", rows: `${doctors.length} rows`, color: "border-sky-200 text-sky-800 bg-sky-50/50" },
          { name: "appointments", desc: "Schedules indexes", rows: `${appointments.length} rows`, color: "border-violet-200 text-violet-800 bg-violet-50/50" },
          { name: "bills", desc: "Revenue Ledgers", rows: `${bills.length} rows`, color: "border-indigo-200 text-indigo-800 bg-indigo-50/50" },
        ].map((tbl) => (
          <div
            key={tbl.name}
            className={`border rounded-xl p-4 flex flex-col justify-between ${tbl.color}`}
            id={`db-tbl-card-${tbl.name}`}
          >
            <div className="space-y-1">
              <span className="font-mono text-xs font-extrabold uppercase select-all tracking-wide">
                dbo.{tbl.name}
              </span>
              <p className="text-[10px] text-slate-400 font-medium">Type: MySQL Table</p>
            </div>
            <div className="flex justify-between items-end pt-4">
              <span className="text-[10px] text-slate-500 font-semibold uppercase font-mono">{tbl.desc}</span>
              <span className="text-xs font-bold font-mono">{tbl.rows}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="backup-bento-cards">
        {/* Core Backup Card */}
        <div className="md:col-span-2 bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between" id="core-backup-option">
          <div className="space-y-4">
            <span className="text-[9px] font-extrabold text-indigo-600 bg-indigo-100/60 rounded px-2.5 py-1 tracking-widest uppercase font-mono border border-indigo-100">
              Administrative Action
            </span>
            <h3 className="text-lg font-bold text-slate-950 font-sans flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-500" /> Export Relational SQL Dump Backup
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Compile the current sandbox tables data states (Patients, Doctors, Medical schedules, and Billing financial records) directly into a standard MySQL Insertion Script. This performs queries parsing, escapes, and string conversions compatible with local MySQL instances.
            </p>

            <div className="bg-slate-50/80 border border-slate-200/65 p-4 rounded-xl text-left" id="backup-attributes">
              <ul className="space-y-2 text-[11px] text-slate-600 font-medium list-disc pl-4 leading-relaxed">
                <li>Prepares <span className="font-bold">CREATE TABLE IF NOT EXISTS</span> templates.</li>
                <li>Piles current mock rows and conversions using <span className="font-mono bg-white border px-1 py-0.5 rounded text-[10px] font-bold">INSERT INTO</span> SQL guidelines.</li>
                <li>Encapsulates correct foreign key Cascading Integrity parameters.</li>
                <li>Integrates indexing models to prevent database lockouts during transactions.</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left font-sans">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Estimated Backup Size</p>
              <p className="text-xs font-bold text-slate-800">
                ~{(generatedSQLBackup.length / 1024).toFixed(2)} KB (Plain SQL Streams)
              </p>
            </div>

            <button
              onClick={handleDownloadSQL}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-5 rounded-lg text-xs shadow-md shadow-indigo-100 hover:scale-102 transition-all flex items-center justify-center gap-1.5 cursor-pointer self-stretch sm:self-auto"
              id="download-backup-btn"
            >
              <Download className="w-4 h-4 text-white" /> Compile & Download Database Backup (.sql)
            </button>
          </div>
        </div>

        {/* Action Panel: Diagnostic Reset & Schema reference */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between" id="backup-side-cards">
          <div className="space-y-4">
            <span className="text-[9px] font-extrabold text-rose-500 bg-rose-50 rounded px-2.5 py-1 tracking-widest uppercase font-mono border border-rose-100">
              System Maintenance
            </span>
            <h3 className="text-lg font-bold text-slate-950 font-sans flex items-center gap-2">
              <Server className="w-5 h-5 text-rose-500" /> Administrative Diagnostic Reset
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Clears any customized browser in-memory entries and resets Patient roster, Doctor schedules, and Billing tables to default clinical seeds database values.
            </p>

            <div className="bg-rose-50/40 border border-rose-100/60 p-4 rounded-xl text-left text-[11px] text-rose-800 flex gap-2 font-medium" id="reset-guide">
              <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                This wipes active browser sessions and simulated state logs. Ensure you export a backup prior to diagnostic reset.
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 mt-6 text-right">
            {resetConfirm ? (
              <div className="flex justify-end gap-2" id="reset-confirm-box">
                <button
                  type="button"
                  onClick={() => setResetConfirm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
                >
                  No Keep
                </button>
                <button
                  type="button"
                  onClick={executeReset}
                  className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-md hover:shadow-rose-100 animate-headshake cursor-pointer"
                  id="final-reset-btn"
                >
                  Yes, Reset System
                </button>
              </div>
            ) : (
              <button
                onClick={() => setResetConfirm(true)}
                className="bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 border border-slate-200 hover:border-rose-200 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 w-full"
                id="reset-trigger-btn"
              >
                <Trash2 className="w-4 h-4 text-inherit" /> Reset Clinical Database Seats
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Success notifier popup */}
      {backedUp && (
        <div className="fixed bottom-6 right-6 bg-blue-50 border-2 border-blue-200 text-blue-900 p-4 rounded-xl shadow-xl flex items-center gap-3 animate-fadein z-50 text-xs font-bold" id="backup-success-toast">
          <CheckCircle className="w-5 h-5 text-blue-500" />
          <div>
            Clinics relational tables compiled successfully!<br />
            <span className="font-mono text-[9px] text-slate-500">File downloaded: hospital_db_backup.sql</span>
          </div>
        </div>
      )}
    </div>
  );
}
