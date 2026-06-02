/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Plus, Search, Edit3, Trash2, SlidersHorizontal, UserPlus, Eye, Heart, X, Check, EyeOff } from "lucide-react";
import { Patient } from "../types";

interface PatientViewProps {
  patients: Patient[];
  onAddPatient: (patient: Patient) => void;
  onUpdatePatient: (patient: Patient) => void;
  onDeletePatient: (id: string) => void;
  currentUser: { name: string; role: string };
  addSystemLog: (action: string, type: "info" | "success" | "warning" | "error") => void;
}

export default function PatientView({
  patients,
  onAddPatient,
  onUpdatePatient,
  onDeletePatient,
  currentUser,
  addSystemLog,
}: PatientViewProps) {
  // 1. Searches & Filters States
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  // Form Fields
  const [patientName, setPatientName] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [patientGender, setPatientGender] = useState("Male");
  const [patientContact, setPatientContact] = useState("");
  const [patientAddress, setPatientAddress] = useState("");
  const [patientHistory, setPatientHistory] = useState("");
  
  // Validation Messages State
  const [validationError, setValidationError] = useState("");
  
  // Dialog state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [selectedPatientHistory, setSelectedPatientHistory] = useState<Patient | null>(null);

  // Computed next ID for Patient
  const nextPatientId = useMemo(() => {
    if (patients.length === 0) return "PAT-001";
    // Parse PAT-010 IDs extract numbers
    const ids = patients.map((p) => {
      const match = p.id.match(/PAT-(\d+)/);
      return match ? parseInt(match[1]) : 0;
    });
    const max = Math.max(...ids);
    return `PAT-${String(max + 1).padStart(3, "0")}`;
  }, [patients]);

  const handleOpenNewForm = () => {
    setEditingPatient(null);
    setPatientName("");
    setPatientAge("");
    setPatientGender("Male");
    setPatientContact("");
    setPatientAddress("");
    setPatientHistory("");
    setValidationError("");
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (p: Patient) => {
    setEditingPatient(p);
    setPatientName(p.name);
    setPatientAge(String(p.age));
    setPatientGender(p.gender);
    setPatientContact(p.contact);
    setPatientAddress(p.address);
    setPatientHistory(p.medicalHistory);
    setValidationError("");
    setIsFormOpen(true);
  };

  // Submit patient add/update
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    // Form Validators
    if (!patientName.trim()) {
      setValidationError("Full Patient name is required.");
      return;
    }
    const ageNum = parseInt(patientAge);
    if (!patientAge || isNaN(ageNum) || ageNum <= 0 || ageNum > 125) {
      setValidationError("Please specify a valid Age (positive number up to 125).");
      return;
    }
    if (!patientContact.trim()) {
      setValidationError("Contact number is required for follow-up communications.");
      return;
    }
    if (!patientAddress.trim()) {
      setValidationError("Patient residential address is required.");
      return;
    }

    if (editingPatient) {
      // Update Mode
      const updated: Patient = {
        ...editingPatient,
        name: patientName.trim(),
        age: ageNum,
        gender: patientGender,
        contact: patientContact.trim(),
        address: patientAddress.trim(),
        medicalHistory: patientHistory.trim(),
      };
      onUpdatePatient(updated);
      addSystemLog(`Modified clinical parameters of Patient Profile: ${updated.id} (${updated.name})`, "success");
    } else {
      // Add Mode
      const fresh: Patient = {
        id: nextPatientId,
        name: patientName.trim(),
        age: ageNum,
        gender: patientGender,
        contact: patientContact.trim(),
        address: patientAddress.trim(),
        medicalHistory: patientHistory.trim() || "No historic records noted.",
        dateCreated: new Date().toISOString().split("T")[0],
      };
      onAddPatient(fresh);
      addSystemLog(`Registered and Indexed patient record: ${fresh.id} - ${fresh.name}`, "success");
    }

    setIsFormOpen(false);
  };

  // Delete trigger
  const confirmDelete = () => {
    if (deleteConfirmId) {
      const p = patients.find((pat) => pat.id === deleteConfirmId);
      onDeletePatient(deleteConfirmId);
      addSystemLog(`De-indexed and deleted Patient registry profile: ${deleteConfirmId} (${p?.name || "unresolved"})`, "warning");
      setDeleteConfirmId(null);
    }
  };

  // Filter registry
  const filteredPatients = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.contact.includes(q) ||
        p.medicalHistory.toLowerCase().includes(q)
    );
  }, [patients, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-blue-500 selection:text-white" id="patient-view-root">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm" id="patient-tool-bar">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patient registry by ID, Name, contact or medical condition..."
            className="w-full bg-slate-50 border border-slate-200 text-sm rounded-lg pl-9 pr-4 py-2 outline-none focus:bg-white focus:border-blue-500 text-slate-800"
            id="search-patient-input"
          />
        </div>
        
        <button
          onClick={handleOpenNewForm}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          id="patient-register-btn"
        >
          <UserPlus className="w-4 h-4" /> Add New Patient
        </button>
      </div>

      {/* Main patients logs dataset table */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-sm overflow-hidden" id="patients-data-table-container">
        <div className="overflow-x-auto min-h-[300px]" id="table-scroll-wrap">
          <table className="w-full text-left border-collapse text-xs" id="patient-registry-table">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold tracking-wider text-[10px] uppercase">
                <th className="py-4 px-6 font-semibold">Patient ID</th>
                <th className="py-4 px-6 font-semibold">Full Name</th>
                <th className="py-4 px-4 font-semibold">Age/Gender</th>
                <th className="py-4 px-6 font-semibold">Primary Contact</th>
                <th className="py-4 px-6 font-semibold">Residential Address</th>
                <th className="py-4 px-6 font-semibold text-center">Medical History</th>
                <th className="py-4 px-6 font-semibold text-center">Action Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    {searchQuery ? "No search match found matching keyword query query." : "No patient catalog registered inside database."}
                  </td>
                </tr>
              ) : (
                filteredPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors" id={`row-pat-${p.id}`}>
                    <td className="py-3.5 px-6 font-mono font-bold text-slate-900">{p.id}</td>
                    <td className="py-3.5 px-6 font-semibold text-slate-800">{p.name}</td>
                    <td className="py-3.5 px-4 font-medium">
                      {p.age} years <span className="text-slate-400">&bull;</span> {p.gender}
                    </td>
                    <td className="py-3.5 px-6 font-mono font-medium text-slate-600">{p.contact}</td>
                    <td className="py-3.5 px-6 max-w-xs truncate text-slate-500" title={p.address}>
                      {p.address}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <button
                        onClick={() => setSelectedPatientHistory(p)}
                        className="text-blue-600 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/10 transition-colors px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1 select-none cursor-pointer text-[10px] uppercase"
                        id={`btn-history-${p.id}`}
                      >
                        <Heart className="w-3.5 h-3.5 text-blue-500" /> Assessment History
                      </button>
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <div className="inline-flex items-center gap-1 border border-slate-100 p-0.5 rounded-lg bg-slate-50" id={`btns-wrap-${p.id}`}>
                        <button
                          onClick={() => handleOpenEditForm(p)}
                          className="hover:bg-white text-slate-600 p-1.5 rounded-md hover:text-blue-600 transition-all cursor-pointer"
                          title="Modify details record"
                          id={`btn-edit-${p.id}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(p.id)}
                          className="hover:bg-white text-slate-600 p-1.5 rounded-md hover:text-rose-600 transition-all cursor-pointer"
                          title="Faceted profile delete"
                          id={`btn-delete-${p.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide Drawer Modal Form for Register / Update patient */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadein" id="patient-form-backdrop">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scaleup" id="patient-form-block">
            {/* Header */}
            <div className="bg-slate-50 border-b border-slate-150 py-4 px-6 flex justify-between items-center" id="patient-form-header">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {editingPatient ? `Modify Record: ${editingPatient.id}` : `Register Workspace Patient [${nextPatientId}]`}
              </h4>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                id="close-patient-form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields body */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4" id="patient-form-element">
              <div className="grid grid-cols-2 gap-4" id="form-grid-demographics">
                {/* ID - Readonly auto info */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Assigned Catalog ID Code
                  </label>
                  <input
                    type="text"
                    disabled
                    value={editingPatient ? editingPatient.id : nextPatientId}
                    className="w-full bg-slate-100/80 border border-slate-200 text-xs rounded-lg px-4 py-2 text-slate-500 font-mono font-bold"
                  />
                </div>

                {/* Name */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Full Patient Name
                  </label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Liam Chesterfield"
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-blue-500 text-slate-800 font-medium"
                    id="patient-name-field"
                  />
                </div>

                {/* Age */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Age In Years
                  </label>
                  <input
                    type="number"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    placeholder="e.g. 34"
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-blue-500 text-slate-800"
                    id="patient-age-field"
                  />
                </div>

                {/* Gender */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Assigned Biological Gender
                  </label>
                  <select
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-blue-500 text-slate-800"
                    id="patient-gender-field"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Contact */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Primary Phone Contact
                  </label>
                  <input
                    type="text"
                    value={patientContact}
                    onChange={(e) => setPatientContact(e.target.value)}
                    placeholder="+1 (555) 012-3456"
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-blue-500 text-slate-800 font-mono"
                    id="patient-contact-field"
                  />
                </div>

                {/* Address */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Residential Home Address
                  </label>
                  <textarea
                    value={patientAddress}
                    onChange={(e) => setPatientAddress(e.target.value)}
                    placeholder="e.g. Apt 15A Bluebell St, Boston MA"
                    rows={2}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-blue-500 text-slate-800 resize-none font-medium"
                    id="patient-address-field"
                  />
                </div>

                {/* History */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Dynamic Medical Summary & Allergies
                  </label>
                  <textarea
                    value={patientHistory}
                    onChange={(e) => setPatientHistory(e.target.value)}
                    placeholder="Add historic clinical assessments, medication charts, and drug allergies."
                    rows={3}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-blue-500 text-slate-800 resize-none font-medium"
                    id="patient-history-field"
                  />
                </div>
              </div>

              {/* Warnings field validations */}
              {validationError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 text-xs px-4 py-3 rounded-lg leading-relaxed font-semibold">
                  {validationError}
                </div>
              )}

              {/* Action footer triggers */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100" id="form-actions-footer">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel Escape
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
                  id="submit-patient-form-btn"
                >
                  {editingPatient ? "Apply Edits Profile" : "Register Patients Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog for Deletions */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadein" id="delete-comfirmation">
          <div className="bg-white border border-slate-100 rounded-xl shadow-2xl p-6 w-full max-w-sm overflow-hidden text-center animate-scaleup">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
              System Removal Confirmation
            </h4>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed bg-slate-50 p-3.5 rounded-lg border border-slate-100">
              Are you sure you want to permanently delete profile <span className="font-bold text-rose-500">{deleteConfirmId}</span>?<br />
              <span className="text-[10px] text-rose-400 font-semibold block mt-1.5">
                WARNING: Deletions will cascade details, removing scheduled appointments.
              </span>
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                No Hold
              </button>
              <button
                onClick={confirmDelete}
                className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer"
                id="do-delete-btn"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Patient Assessment Slider History Modal */}
      {selectedPatientHistory && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px] flex items-center justify-center p-4 z-50 animate-fadein" id="mhistory-modal-backdrop">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scaleup" id="mhistory-modal">
            {/* Header */}
            <div className="bg-slate-50 border-b border-slate-100 py-4 px-6 flex justify-between items-center" id="mhistory-header">
              <div className="flex items-center gap-2 text-blue-600">
                <Heart className="w-5 h-5 text-blue-500 fill-blue-500/10 animate-pulse" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">
                  Medical Record: {selectedPatientHistory.id}
                </h4>
              </div>
              <button
                onClick={() => setSelectedPatientHistory(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Assessment logs block */}
            <div className="p-6 space-y-4" id="mhistory-body">
              <div className="space-y-0.5">
                <h5 className="text-base font-bold text-slate-950 pr-8">{selectedPatientHistory.name}</h5>
                <p className="text-[10px] text-slate-400 font-semibold uppercase font-mono">
                  {selectedPatientHistory.age} yr old {selectedPatientHistory.gender} &bull; Registered: {selectedPatientHistory.dateCreated}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  Archived Clinical Evaluations
                </span>
                <div className="bg-slate-50/70 border border-slate-200/50 p-4 rounded-xl text-xs text-slate-700 leading-relaxed font-medium whitespace-pre-line shadow-xs">
                  {selectedPatientHistory.medicalHistory}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedPatientHistory(null)}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-md cursor-pointer transition-colors"
                >
                  Acknowledge & Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
