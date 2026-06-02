/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Plus, Search, HelpCircle, Activity, X, Check, Edit3, Trash2, Calendar, User, UserCheck, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { Appointment, Patient, Doctor } from "../types";

interface AppointmentViewProps {
  appointments: Appointment[];
  patients: Patient[];
  doctors: Doctor[];
  onBookAppointment: (app: Appointment) => void;
  onUpdateAppointment: (app: Appointment) => void;
  onCancelAppointment: (id: string) => void;
  currentUser: { name: string; role: string };
  addSystemLog: (action: string, type: "info" | "success" | "warning" | "error") => void;
}

export default function AppointmentView({
  appointments,
  patients,
  doctors,
  onBookAppointment,
  onUpdateAppointment,
  onCancelAppointment,
  currentUser,
  addSystemLog,
}: AppointmentViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Appointment | null>(null);

  // Form Fields
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [appDate, setAppDate] = useState("");
  const [appTime, setAppTime] = useState("09:00");
  const [appStatus, setAppStatus] = useState<"Scheduled" | "Completed" | "Cancelled">("Scheduled");
  const [appReason, setAppReason] = useState("");

  const [validationError, setValidationError] = useState("");

  // Auto id generation
  const nextAppId = useMemo(() => {
    if (appointments.length === 0) return "APP-001";
    const ids = appointments.map((a) => {
      const match = a.id.match(/APP-(\d+)/);
      return match ? parseInt(match[1]) : 0;
    });
    const max = Math.max(...ids);
    return `APP-${String(max + 1).padStart(3, "0")}`;
  }, [appointments]);

  // Check selected doctor availability
  const selectedDoctorAvailability = useMemo(() => {
    if (!doctorId) return null;
    return doctors.find((d) => d.id === doctorId) || null;
  }, [doctorId, doctors]);

  const handleOpenNewForm = () => {
    setEditingApp(null);
    setPatientId(patients[0]?.id || "");
    setDoctorId(doctors[0]?.id || "");
    
    // Set default tomorrow date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setAppDate(tomorrow.toISOString().split("T")[0]);
    
    setAppTime("10:00");
    setAppStatus("Scheduled");
    setAppReason("");
    setValidationError("");
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (a: Appointment) => {
    setEditingApp(a);
    setPatientId(a.patientId);
    setDoctorId(a.doctorId);
    setAppDate(a.date);
    setAppTime(a.time.slice(0, 5));
    setAppStatus(a.status);
    setAppReason(a.reason);
    setValidationError("");
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!patientId) {
      setValidationError("Please select a registered patient. Register one first if needed.");
      return;
    }
    if (!doctorId) {
      setValidationError("Please select an active doctor for department allocation.");
      return;
    }
    if (!appDate) {
      setValidationError("Please specify appointment date.");
      return;
    }
    if (!appTime) {
      setValidationError("Specify appointment time coordinates.");
      return;
    }
    if (!appReason.trim()) {
      setValidationError("Please explain the clinical diagnosis requirements or reason for consult.");
      return;
    }

    const patient = patients.find((p) => p.id === patientId);
    const doctor = doctors.find((d) => d.id === doctorId);

    if (!patient || !doctor) {
      setValidationError("Error matching patient or doctor profile records.");
      return;
    }

    if (editingApp) {
      const updated: Appointment = {
        ...editingApp,
        patientId,
        patientName: patient.name,
        doctorId,
        doctorName: doctor.name,
        date: appDate,
        time: appTime + ":00",
        status: appStatus,
        reason: appReason.trim(),
      };
      onUpdateAppointment(updated);
      addSystemLog(`Rescheduled consultation schedule ${updated.id} to ${updated.date} with ${updated.doctorName}`, "success");
    } else {
      const fresh: Appointment = {
        id: nextAppId,
        patientId,
        patientName: patient.name,
        doctorId,
        doctorName: doctor.name,
        date: appDate,
        time: appTime + ":00",
        status: "Scheduled",
        reason: appReason.trim(),
      };
      onBookAppointment(fresh);
      addSystemLog(`Scheduled general checkup appointment: ${fresh.id} for ${fresh.patientName} with ${fresh.doctorName}`, "success");
    }

    setIsFormOpen(false);
  };

  const handleCancelQuick = (id: string) => {
    onCancelAppointment(id);
    addSystemLog(`Cancelled clinical consultation schedule: ${id}`, "warning");
  };

  const handleCompleteQuick = (id: string) => {
    const app = appointments.find((a) => a.id === id);
    if (app) {
      const updated: Appointment = {
        ...app,
        status: "Completed",
      };
      onUpdateAppointment(updated);
      addSystemLog(`Acknowledged completed medical appointment: ${id} (${app.patientName})`, "success");
    }
  };

  // Filter schedules
  const filteredAppointments = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return appointments;
    return appointments.filter(
      (a) =>
        a.id.toLowerCase().includes(q) ||
        a.patientId.toLowerCase().includes(q) ||
        a.patientName.toLowerCase().includes(q) ||
        a.doctorName.toLowerCase().includes(q) ||
        a.reason.toLowerCase().includes(q)
    );
  }, [appointments, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-blue-500 selection:text-white" id="appointment-view-root">
      {/* Search Controls Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between bg-white border border-slate-200/90 rounded-xl p-4 shadow-sm" id="appointment-tool-bar">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search appointments schedule by ID, Patient name or Doctor name..."
            className="w-full bg-slate-50 border border-slate-200 text-sm rounded-lg pl-9 pr-4 py-2 outline-none focus:bg-white focus:border-blue-500 text-slate-800"
            id="search-appointment-input"
          />
        </div>

        <button
          onClick={handleOpenNewForm}
          className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          id="book-appointment-btn"
        >
          <Calendar className="w-4 h-4" /> Book Appointment
        </button>
      </div>

      {/* Main Schedules Datatable */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-sm overflow-hidden" id="appointments-table-container">
        <div className="overflow-x-auto min-h-[300px]" id="app-table-scroll-wrap">
          <table className="w-full text-left border-collapse text-xs" id="appointments-registry-table">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold tracking-wider text-[10px] uppercase">
                <th className="py-4 px-6 font-semibold">Appointment ID</th>
                <th className="py-4 px-6 font-semibold">Patient Information</th>
                <th className="py-4 px-6 font-semibold">Assigned Doctor</th>
                <th className="py-4 px-6 font-semibold">Scheduled Date/Time</th>
                <th className="py-4 px-6 font-semibold">Clinical Reason Summary</th>
                <th className="py-4 px-4 font-semibold text-center">Status</th>
                <th className="py-4 px-6 font-semibold text-center">Operation Triggers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    {searchQuery ? "No matches found." : "No scheduled clinical consultations registered inside system."}
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((a) => {
                  let statusBadge = "bg-green-50 text-green-700 border-green-100";
                  if (a.status === "Scheduled") statusBadge = "bg-violet-50 text-violet-700 border-violet-100";
                  if (a.status === "Cancelled") statusBadge = "bg-rose-50 text-rose-700 border-rose-100";

                  return (
                    <tr key={a.id} className="hover:bg-slate-50/50 transition-colors" id={`row-app-${a.id}`}>
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-950">{a.id}</td>
                      <td className="py-3.5 px-6">
                        <div className="space-y-0.5">
                          <span className="font-semibold text-slate-800">{a.patientName}</span>
                          <span className="text-[10px] text-slate-400 font-mono font-medium block">
                            ID Ref: {a.patientId}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 font-semibold text-slate-800">{a.doctorName}</td>
                      <td className="py-3.5 px-6 font-medium">
                        <div className="flex items-center gap-1.5 text-slate-700">
                          <Calendar className="w-3.5 h-3.5 text-violet-400" />
                          <span>{a.date}</span>
                          <span className="text-slate-300">|</span>
                          <Clock className="w-3.5 h-3.5 text-violet-400" />
                          <span className="font-mono">{a.time.substring(0, 5)}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 max-w-xs truncate text-slate-500 font-medium" title={a.reason}>
                        {a.reason}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase font-mono tracking-wider ${statusBadge}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <div className="inline-flex items-center gap-1.5" id={`app-actions-${a.id}`}>
                          {a.status === "Scheduled" && (
                            <>
                              <button
                                onClick={() => handleCompleteQuick(a.id)}
                                className="bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 px-2.5 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer"
                                title="Ack Complete Consult"
                                id={`btn-complete-${a.id}`}
                              >
                                Mark Complete
                              </button>
                              <button
                                onClick={() => handleCancelQuick(a.id)}
                                className="bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 px-2.5 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer"
                                title="Cancel consultation"
                                id={`btn-cancel-${a.id}`}
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleOpenEditForm(a)}
                            className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Reschedule Consultation"
                            id={`btn-resched-${a.id}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Form Overlay Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadein" id="app-form-backdrop">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scaleup" id="app-form-block">
            {/* Header */}
            <div className="bg-slate-50 border-b border-slate-150 py-4 px-6 flex justify-between items-center" id="app-form-header">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {editingApp ? `Reschedule Consultation: ${editingApp.id}` : `Book Appointment Workspace [${nextAppId}]`}
              </h4>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Inputs body */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4" id="app-form-element">
              <div className="grid grid-cols-2 gap-4" id="app-form-grid">
                {/* ID Info readonly */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Catalog ID Reference
                  </label>
                  <input
                    type="text"
                    disabled
                    value={editingApp ? editingApp.id : nextAppId}
                    className="w-full bg-slate-100/85 border border-slate-200 text-xs rounded-lg px-4 py-2 text-slate-500 font-mono font-bold"
                  />
                </div>

                {/* Patient Selector */}
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Choose Registered Patient
                  </label>
                  <select
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    disabled={!!editingApp} // Lock patient on reschedule
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-violet-500 text-slate-800 font-medium disabled:bg-slate-50 disabled:text-slate-500"
                    id="app-patient-select"
                  >
                    {patients.length === 0 ? (
                      <option value="">No registered patients exists</option>
                    ) : (
                      patients.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.id})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Doctor Selection with Inline Availability check! */}
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Select Clinical Doctor
                  </label>
                  <select
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-violet-500 text-slate-800 font-medium"
                    id="app-doctor-select"
                  >
                    {doctors.length === 0 ? (
                      <option value="">No active doctors rostered</option>
                    ) : (
                      doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} &bull; {d.department}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Alert check-box for Availability details */}
                {selectedDoctorAvailability && (
                  <div className="col-span-2 transition-all p-3 rounded-lg border text-[11px] flex items-start gap-2.5 leading-relaxed font-medium" id="doct-availability-banner">
                    {selectedDoctorAvailability.availability === "Active" ||
                    selectedDoctorAvailability.availability === "On Duty" ? (
                      <div className="bg-blue-50 border-blue-100 text-blue-800 flex items-start gap-2.5 p-1 px-2 rounded-md w-full">
                        <CheckCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">{selectedDoctorAvailability.name}</span> is actively scheduled on duty today. Booking process approved.
                        </div>
                      </div>
                    ) : (
                      <div className="bg-amber-50 border-amber-150 text-amber-900 flex items-start gap-2.5 p-2 rounded-md w-full animate-headshake">
                        <AlertTriangle className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-900">{selectedDoctorAvailability.name}</span> is currently tagged as <span className="font-extrabold text-amber-700 uppercase font-mono">{selectedDoctorAvailability.availability}</span> in faculty rosters. Scheduling here might require shifting other clinics schedules.
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Date */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Consultation Date
                  </label>
                  <input
                    type="date"
                    value={appDate}
                    onChange={(e) => setAppDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-violet-500 text-slate-800 text-center font-semibold"
                    id="app-date-field"
                  />
                </div>

                {/* Time */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Appointment Slot Time
                  </label>
                  <select
                    value={appTime}
                    onChange={(e) => setAppTime(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-violet-500 text-slate-800 font-mono text-center font-bold"
                    id="app-time-field"
                  >
                    <option value="08:00">08:00 AM</option>
                    <option value="09:00">09:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="13:00">01:00 PM</option>
                    <option value="14:00">02:00 PM</option>
                    <option value="15:05">03:00 PM</option>
                    <option value="16:00">04:00 PM</option>
                  </select>
                </div>

                {/* Status if editing */}
                {editingApp && (
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                      Active Booking Status
                    </label>
                    <select
                      value={appStatus}
                      onChange={(e) => setAppStatus(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-violet-500 text-slate-800"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                )}

                {/* Reason description */}
                <div className="space-y-1.5 col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
                    Chief Complaint & Reason for Consultation
                  </label>
                  <textarea
                    value={appReason}
                    onChange={(e) => setAppReason(e.target.value)}
                    placeholder="Describe main diagnostic findings, persistent symptoms or regular checkup purposes."
                    rows={3}
                    className="w-full bg-white border border-slate-200 text-xs rounded-lg px-4 py-2 outline-none focus:border-violet-500 text-slate-800 resize-none font-medium"
                    id="app-reason-field"
                  />
                </div>
              </div>

              {/* Form Validation notice */}
              {validationError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 text-xs px-4 py-3 rounded-lg leading-relaxed font-semibold">
                  {validationError}
                </div>
              )}

              {/* Form Actions Footer */}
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
                  className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
                  id="submit-app-btn"
                >
                  {editingApp ? "Reschedule Consultation" : "Schedule Clinical Appointment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
