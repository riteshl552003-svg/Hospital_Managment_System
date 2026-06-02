/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Plus, Search, Edit3, Trash2, ShieldAlert, Heart, X, Check, Eye, User, Briefcase, Mail, PhoneCall } from "lucide-react";
import { Doctor } from "../types";

interface DoctorViewProps {
  doctors: Doctor[];
  onAddDoctor: (doc: Doctor) => void;
  onUpdateDoctor: (doc: Doctor) => void;
  onDeleteDoctor: (id: string) => void;
  currentUser: { name: string; role: string };
  addSystemLog: (action: string, type: "info" | "success" | "warning" | "error") => void;
}

export const DEPARTMENTS = [
  "Cardiology",
  "Pediatrics",
  "Neurology",
  "Oncology",
  "Orthopedics",
  "General Medicine",
  "Emergency Medicine",
  "Dermatology",
];

export default function DoctorView({
  doctors,
  onAddDoctor,
  onUpdateDoctor,
  onDeleteDoctor,
  currentUser,
  addSystemLog,
}: DoctorViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Doctor | null>(null);

  // Form Fields
  const [docName, setDocName] = useState("");
  const [docDept, setDocDept] = useState("Cardiology");
  const [docSpecialization, setDocSpecialization] = useState("");
  const [docContact, setDocContact] = useState("");
  const [docEmail, setDocEmail] = useState("");
  const [docAvailability, setDocAvailability] = useState<"Active" | "On Duty" | "On Leave" | "Off Duty">("Active");

  // Input Error Validations
  const [validationError, setValidationError] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Auto id assignment logic
  const nextDocId = useMemo(() => {
    if (doctors.length === 0) return "DOC-001";
    const ids = doctors.map((d) => {
      const match = d.id.match(/DOC-(\d+)/);
      return match ? parseInt(match[1]) : 0;
    });
    const max = Math.max(...ids);
    return `DOC-${String(max + 1).padStart(3, "0")}`;
  }, [doctors]);

  const handleOpenNewForm = () => {
    setEditingDoc(null);
    setDocName("");
    setDocDept("Cardiology");
    setDocSpecialization("");
    setDocContact("");
    setDocEmail("");
    setDocAvailability("Active");
    setValidationError("");
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (d: Doctor) => {
    setEditingDoc(d);
    setDocName(d.name);
    setDocDept(d.department);
    setDocSpecialization(d.specialization);
    setDocContact(d.contact);
    setDocEmail(d.email);
    setDocAvailability(d.availability);
    setValidationError("");
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    // Form Validators
    if (!docName.trim()) {
      setValidationError("Please specify doctor's full name.");
      return;
    }
    if (!docSpecialization.trim()) {
      setValidationError("Expert specialization sector is required.");
      return;
    }
    if (!docContact.trim()) {
      setValidationError("Contact phone coordinates are required.");
      return;
    }
    if (!docEmail.trim() || !docEmail.includes("@")) {
      setValidationError("Enter a valid electronic mail coordinates.");
      return;
    }

    if (editingDoc) {
      const updated: Doctor = {
        ...editingDoc,
        name: docName.trim(),
        department: docDept,
        specialization: docSpecialization.trim(),
        contact: docContact.trim(),
        email: docEmail.trim(),
        availability: docAvailability,
      };
      onUpdateDoctor(updated);
      addSystemLog(`Modified administrative details of Doctor profile: ${updated.id} (${updated.name})`, "success");
    } else {
      const fresh: Doctor = {
        id: nextDocId,
        name: docName.trim(),
        department: docDept,
        specialization: docSpecialization.trim(),
        contact: docContact.trim(),
        email: docEmail.trim(),
        availability: docAvailability,
      };
      onAddDoctor(fresh);
      addSystemLog(`Registered and assigned Doctor faculty: ${fresh.id} - ${fresh.name}`, "success");
    }

    setIsFormOpen(false);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      const d = doctors.find((doc) => doc.id === deleteConfirmId);
      onDeleteDoctor(deleteConfirmId);
      addSystemLog(`De-indexed and removed Doctor record: ${deleteConfirmId} (${d?.name || "unresolved"})`, "warning");
      setDeleteConfirmId(null);
    }
  };

  // Search matching
  const filteredDoctors = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return doctors;
    return doctors.filter(
      (d) =>
        d.id.toLowerCase().includes(q) ||
        d.name.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q)
    );
  }, [doctors, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-blue-500 selection:text-white" id="doctor-view-root">
      {/* Search Actions header */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm" id="doctor-tool-bar">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roster by specialist ID, Name, Department or specialization..."
            className="w-full bg-slate-50 border border-slate-200 text-sm rounded-lg pl-9 pr-4 py-2 outline-none focus:bg-white focus:border-blue-500 text-slate-800"
            id="search-doctor-input"
          />
        </div>

        <button
          onClick={handleOpenNewForm}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          id="doctor-add-btn"
        >
          <User className="w-4 h-4" /> Add Doctor Profile
        </button>
      </div>

      {/* Grid listing of Doctors cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5" id="doctors-listing-grid">
        {filteredDoctors.length === 0 ? (
          <div className="col-span-full bg-white border border-slate-200/90 rounded-xl p-12 text-center text-slate-400 font-medium">
            {searchQuery ? "No search matches found." : "No registered doctor profiles exist in the system yet."}
          </div>
        ) : (
          filteredDoctors.map((d) => {
            // Badges color code mapping
            let availBadge = "bg-green-50 text-green-700 border-green-100";
            if (d.availability === "On Duty") availBadge = "bg-blue-50 text-blue-700 border-blue-100";
            if (d.availability === "On Leave") availBadge = "bg-amber-50 text-amber-700 border-amber-100";
            if (d.availability === "Off Duty") availBadge = "bg-rose-50 text-rose-700 border-rose-100";

            return (
              <div
                key={d.id}
                className="bg-white border border-slate-200/95 shadow-xs hover:border-sky-500/30 hover:shadow-lg hover:shadow-slate-100/50 rounded-xl p-5 transition-all duration-300 flex flex-col justify-between"
                id={`doctor-card-${d.id}`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-bold text-sky-700 font-mono bg-sky-50 px-2 py-0.5 rounded border border-sky-100 uppercase">
                        {d.id}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">{d.name}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase font-mono tracking-wider ${availBadge}`}>
                      {d.availability}
                    </span>
                  </div>

                  {/* Details parameters */}
                  <div className="space-y-2.5 my-4 text-xs text-slate-600 border-t border-b border-slate-50 py-3.5">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400 inline" />
                      <span className="font-semibold text-slate-700">{d.department}</span>
                      <span className="text-slate-300">|</span>
                      <span>{d.specialization}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <PhoneCall className="w-3.5 h-3.5 text-slate-400 inline" />
                      <span>{d.contact}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400 inline" />
                      <span className="truncate">{d.email}</span>
                    </div>
                  </div>
                </div>

                {/* Card controls */}
                <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Department Unit
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEditForm(d)}
                      className="bg-slate-50 text-slate-600 hover:bg-sky-50 hover:text-sky-600 border border-slate-200/50 p-2 rounded-lg transition-colors cursor-pointer"
                      title="Edit Profile Details"
                      id={`doc-edit-btn-${d.id}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(d.id)}
                      className="bg-slate-50 text-slate-600 hover:bg-rose-50 hover:text-rose-600 border border-slate-200/50 p-2 rounded-lg transition-colors cursor-pointer"
                      title="Delete Doctor Faculty"
                      id={`doc-delete-btn-${d.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Roster form dialog block */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadein" id="doctor-form-backdrop">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scaleup" id="doctor-form-block">
            {/* Header */}
            <div className="bg-slate-50 border-b border-slate-150 py-4 px-6 flex justify-between items-center" id="doctor-form-header">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {editingDoc ? `Modify profile: ${editingDoc.id}` : `Add Doctor Profile [${nextDocId}]`}
              </h4>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form list fields */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4" id="doctor-form-element">
              <div className="grid grid-cols-2 gap-4" id="doctor-form-grid">
                {/* ID - Readonly info */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Assigned ID Badge
                  </label>
                  <input
                    type="text"
                    disabled
                    value={editingDoc ? editingDoc.id : nextDocId}
                    className="w-full bg-slate-100/80 border border-slate-200 text-xs rounded-lg px-4 py-2 text-slate-500 font-mono font-bold"
                  />
                </div>

                {/* Full name */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Doctor Title & Full Name
                  </label>
                  <input
                    type="text"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="e.g. Dr. Jennifer Vance"
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-sky-500 text-slate-800 font-medium"
                    id="doctor-name-field"
                  />
                </div>

                {/* Department Selection */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Assigned Medical Department
                  </label>
                  <select
                    value={docDept}
                    onChange={(e) => setDocDept(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-sky-500 text-slate-800"
                    id="doctor-dept-field"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Specialization */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Medical Specialization Sector
                  </label>
                  <input
                    type="text"
                    value={docSpecialization}
                    onChange={(e) => setDocSpecialization(e.target.value)}
                    placeholder="e.g. Pediatric Intensive Care"
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-sky-500 text-slate-800"
                    id="doctor-specialization-field"
                  />
                </div>

                {/* Phone Contact */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Primary Phone Contact
                  </label>
                  <input
                    type="text"
                    value={docContact}
                    onChange={(e) => setDocContact(e.target.value)}
                    placeholder="+1 (555) 019-3482"
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-sky-500 text-slate-800 font-mono"
                    id="doctor-contact-field"
                  />
                </div>

                {/* Email address */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Email Contact Coordinates
                  </label>
                  <input
                    type="email"
                    value={docEmail}
                    onChange={(e) => setDocEmail(e.target.value)}
                    placeholder="e.g. jvance@stgregory.org"
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-sky-500 text-slate-800 font-medium"
                    id="doctor-email-field"
                  />
                </div>

                {/* Availability status */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Active Availability Status
                  </label>
                  <select
                    value={docAvailability}
                    onChange={(e) => setDocAvailability(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-sky-500 text-slate-800"
                    id="doctor-availability-field"
                  >
                    <option value="Active">Active</option>
                    <option value="On Duty">On Duty</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </div>
              </div>

              {/* Error messages validations */}
              {validationError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 text-xs px-4 py-3 rounded-lg leading-relaxed font-semibold">
                  {validationError}
                </div>
              )}

              {/* Action buttons triggers */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
                  id="submit-doctor-form-btn"
                >
                  {editingDoc ? "Save Details Profile" : "Register Doctor Staff"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog for Deletions */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadein" id="doc-delete-backdrop">
          <div className="bg-white border border-slate-100 rounded-xl shadow-2xl p-6 w-full max-w-sm overflow-hidden text-center animate-scaleup">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
              Remove Faculty Member
            </h4>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed bg-slate-50 p-3.5 rounded-lg border border-slate-100">
              Are you sure you want to permanently delete profile <span className="font-bold text-rose-500">{deleteConfirmId}</span> and de-index their department schedules?<br />
              <span className="text-[10px] text-rose-400 font-semibold block mt-1.5">
                WARNING: Deletions will cascade details, cancellation scheduled consultations.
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
                className="bg-rose-50 hover:bg-rose-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer"
                id="doc-do-delete-btn"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
