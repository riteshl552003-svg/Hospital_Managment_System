/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import {
  Activity,
  Users,
  Stethoscope,
  Calendar,
  Receipt,
  Terminal,
  Database,
  Lock,
  LogOut,
  Clock,
  LayoutDashboard,
  Sparkles,
  Search,
  ChevronRight
} from "lucide-react";
import { User, Patient, Doctor, Appointment, Bill, SystemLog } from "./types";
import LoginScreen from "./components/LoginScreen";
import DashboardView from "./components/DashboardView";
import PatientView from "./components/PatientView";
import DoctorView from "./components/DoctorView";
import AppointmentView from "./components/AppointmentView";
import BillingView from "./components/BillingView";
import CodeHubView from "./components/CodeHubView";
import BackupHubView from "./components/BackupHubView";

// =======================================================
// CLINC SEED RECORDS (Matching Java schema.sql)
// =======================================================

const SEED_PATIENTS: Patient[] = [
  {
    id: "PAT-001",
    name: "Jonathan Miller",
    age: 45,
    gender: "Male",
    contact: "+1 (555) 014-9844",
    address: "189 Oak Ridge Dr, Boston, MA",
    medicalHistory: "Chronic coronary artery disease; Previous Angioplasty (2023).",
    dateCreated: "2026-06-02",
  },
  {
    id: "PAT-002",
    name: "Clara Henderson",
    age: 8,
    gender: "Female",
    contact: "+1 (555) 015-3298",
    address: "402 Elmwood Ave, Cambridge, MA",
    medicalHistory: "Asthma triggered by seasonal pollen. Taking Albuterol.",
    dateCreated: "2026-06-02",
  },
  {
    id: "PAT-003",
    name: "Marcus Vance",
    age: 62,
    gender: "Male",
    contact: "+1 (555) 017-1188",
    address: "74 Pine Crest Rd, Newton, MA",
    medicalHistory: "Type II Diabetes, stage-2 Hypertension. Prescribed Metformin.",
    dateCreated: "2026-06-01",
  },
  {
    id: "PAT-004",
    name: "Lydia Montgomery",
    age: 29,
    gender: "Female",
    contact: "+1 (555) 012-4411",
    address: "81 Beacon St, Apt 4B, Boston, MA",
    medicalHistory: "Routine prenatal assessment; gestational week 12.",
    dateCreated: "2026-06-01",
  },
];

const SEED_DOCTORS: Doctor[] = [
  {
    id: "DOC-001",
    name: "Dr. Alexander Smith",
    department: "Cardiology",
    specialization: "Interventional Cardiologist",
    contact: "+1 (555) 019-2831",
    email: "asmith@stgregory.org",
    availability: "Active",
  },
  {
    id: "DOC-002",
    name: "Dr. Evelyn Foster",
    department: "Pediatrics",
    specialization: "Critical Care Neonatology",
    contact: "+1 (555) 019-3549",
    email: "efoster@stgregory.org",
    availability: "On Duty",
  },
  {
    id: "DOC-003",
    name: "Dr. Richard Vance",
    department: "Neurology",
    specialization: "Clinical Neurophysiologist",
    contact: "+1 (555) 019-8671",
    email: "rvance@stgregory.org",
    availability: "Active",
  },
  {
    id: "DOC-004",
    name: "Dr. Sarah Lin",
    department: "Oncology",
    specialization: "Surgical Oncologist",
    contact: "+1 (555) 019-4822",
    email: "slin@stgregory.org",
    availability: "On Leave",
  },
];

const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: "APP-001",
    patientId: "PAT-001",
    patientName: "Jonathan Miller",
    doctorId: "DOC-001",
    doctorName: "Dr. Alexander Smith",
    date: "2026-06-02",
    time: "09:30:00",
    status: "Scheduled",
    reason: "Routine cardiology ECG follow-up and enzyme profiling.",
  },
  {
    id: "APP-002",
    patientId: "PAT-002",
    patientName: "Clara Henderson",
    doctorId: "DOC-002",
    doctorName: "Dr. Evelyn Foster",
    date: "2026-06-02",
    time: "11:00:00",
    status: "Completed",
    reason: "Annual pediatric health assessment.",
  },
  {
    id: "APP-003",
    patientId: "PAT-003",
    patientName: "Marcus Vance",
    doctorId: "DOC-003",
    doctorName: "Dr. Richard Vance",
    date: "2026-06-03",
    time: "14:00:00",
    status: "Scheduled",
    reason: "Neurology assessment for persistent neuropathic pain.",
  },
];

const SEED_BILLS: Bill[] = [
  {
    id: "BIL-001",
    patientId: "PAT-001",
    patientName: "Jonathan Miller",
    date: "2026-06-02",
    consultationCharges: 200.00,
    medicineCharges: 120.50,
    taxRate: 15,
    taxAmount: 48.08,
    totalAmount: 368.58,
    status: "Paid",
    paymentMethod: "Credit Card",
  },
  {
    id: "BIL-002",
    patientId: "PAT-002",
    patientName: "Clara Henderson",
    date: "2026-06-02",
    consultationCharges: 150.00,
    medicineCharges: 35.00,
    taxRate: 15,
    taxAmount: 27.75,
    totalAmount: 212.75,
    status: "Paid",
    paymentMethod: "Cash",
  },
  {
    id: "BIL-003",
    patientId: "PAT-003",
    patientName: "Marcus Vance",
    date: "2026-06-03",
    consultationCharges: 250.00,
    medicineCharges: 180.00,
    taxRate: 15,
    taxAmount: 64.50,
    totalAmount: 494.50,
    status: "Unpaid",
    paymentMethod: "Cash",
  },
];

export default function App() {
  // 1. Session state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>("DASHBOARD");

  // Load user session from storage if it exists
  useEffect(() => {
    const savedUser = localStorage.getItem("hms_session_user");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem("hms_session_user");
      }
    }
  }, []);

  // 2. Database persistent properties states
  const [patients, setPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem("hms_db_patients");
    return saved ? JSON.parse(saved) : SEED_PATIENTS;
  });

  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    const saved = localStorage.getItem("hms_db_doctors");
    return saved ? JSON.parse(saved) : SEED_DOCTORS;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem("hms_db_appointments");
    return saved ? JSON.parse(saved) : SEED_APPOINTMENTS;
  });

  const [bills, setBills] = useState<Bill[]>(() => {
    const saved = localStorage.getItem("hms_db_bills");
    return saved ? JSON.parse(saved) : SEED_BILLS;
  });

  const [logs, setLogs] = useState<SystemLog[]>(() => {
    const saved = localStorage.getItem("hms_system_logs");
    return saved ? JSON.parse(saved) : [
      {
        id: "LOG-001",
        timestamp: new Date().toISOString(),
        user: "System Daemon",
        role: "Core OS",
        action: "Hospital Management Database connected in memory via JDBC Simulator.",
        type: "info" as const
      },
      {
        id: "LOG-002",
        timestamp: new Date().toISOString(),
        user: "System Daemon",
        role: "Core OS",
        action: "Superadmin root keys seeded under 'admin' account context.",
        type: "success" as const
      }
    ];
  });

  // Sync state modifications onto local-storage
  useEffect(() => {
    localStorage.setItem("hms_db_patients", JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem("hms_db_doctors", JSON.stringify(doctors));
  }, [doctors]);

  useEffect(() => {
    localStorage.setItem("hms_db_appointments", JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem("hms_db_bills", JSON.stringify(bills));
  }, [bills]);

  useEffect(() => {
    localStorage.setItem("hms_system_logs", JSON.stringify(logs));
  }, [logs]);

  // System audit log compiler helper
  const addSystemLog = (action: string, type: "info" | "success" | "warning" | "error" = "info") => {
    const author = currentUser ? currentUser.name : "System Daemon";
    const role = currentUser ? currentUser.role : "Core OS";
    
    const freshLog: SystemLog = {
      id: `LOG-${String(logs.length + 1).padStart(3, "0")}`,
      timestamp: new Date().toISOString(),
      user: author,
      role: role,
      action: action,
      type: type,
    };
    setLogs((prev) => [freshLog, ...prev]);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("hms_session_user", JSON.stringify(user));
    
    // log auth events
    const freshLog: SystemLog = {
      id: `LOG-${String(logs.length + 1).padStart(3, "0")}`,
      timestamp: new Date().toISOString(),
      user: user.name,
      role: user.role,
      action: `Terminal session opened for authority role: ${user.role} context.`,
      type: "success",
    };
    setLogs((prev) => [freshLog, ...prev]);
  };

  const handleLogout = () => {
    if (currentUser) {
      addSystemLog(`Terminal session closed down securely. Locked administrative console.`, "info");
    }
    setCurrentUser(null);
    localStorage.removeItem("hms_session_user");
    setActiveTab("DASHBOARD");
  };

  // State Manipulators
  const handleAddPatient = (freshPat: Patient) => {
    setPatients((prev) => [freshPat, ...prev]);
  };

  const handleUpdatePatient = (updatedPat: Patient) => {
    setPatients((prev) => prev.map((p) => (p.id === updatedPat.id ? updatedPat : p)));
    // Also sync appointment patient-names in case modified
    setAppointments((prev) =>
      prev.map((a) =>
        a.patientId === updatedPat.id ? { ...a, patientName: updatedPat.name } : a
      )
    );
  };

  const handleDeletePatient = (id: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
    // Cascade Delete Appointments linked to deleted patient
    setAppointments((prev) => prev.filter((a) => a.patientId !== id));
  };

  const handleAddDoctor = (freshDoc: Doctor) => {
    setDoctors((prev) => [freshDoc, ...prev]);
  };

  const handleUpdateDoctor = (updatedDoc: Doctor) => {
    setDoctors((prev) => prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d)));
    // Sync appointments doctor name
    setAppointments((prev) =>
      prev.map((a) =>
        a.doctorId === updatedDoc.id ? { ...a, doctorName: updatedDoc.name } : a
      )
    );
  };

  const handleDeleteDoctor = (id: string) => {
    setDoctors((prev) => prev.filter((d) => d.id !== id));
    // Cascade Cancel Appointments
    setAppointments((prev) =>
      prev.map((a) =>
        a.doctorId === id ? { ...a, status: "Cancelled" as const } : a
      )
    );
  };

  const handleBookAppointment = (freshApp: Appointment) => {
    setAppointments((prev) => [freshApp, ...prev]);
  };

  const handleUpdateAppointment = (updatedApp: Appointment) => {
    setAppointments((prev) => prev.map((a) => (a.id === updatedApp.id ? updatedApp : a)));
  };

  const handleCancelAppointment = (id: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Cancelled" as const } : a))
    );
  };

  const handleAddBill = (freshBill: Bill) => {
    setBills((prev) => [freshBill, ...prev]);
  };

  const handleUpdatePaymentStatus = (billId: string, status: "Paid" | "Unpaid", method: string) => {
    setBills((prev) =>
      prev.map((b) => (b.id === billId ? { ...b, status, paymentMethod: method } : b))
    );
  };

  const handleFactoryReset = () => {
    setPatients(SEED_PATIENTS);
    setDoctors(SEED_DOCTORS);
    setAppointments(SEED_APPOINTMENTS);
    setBills(SEED_BILLS);
    setLogs([
      {
        id: "LOG-001",
        timestamp: new Date().toISOString(),
        user: "System Daemon",
        role: "Core OS",
        action: "Factory reset complete. Clinical state parameters loaded.",
        type: "info"
      }
    ]);
  };

  // Clock widget helper state hook
  const [timeStr, setTimeStr] = useState("");
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(
        d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Dynamic Content Tab routing dispatcher
  const renderTabContent = () => {
    if (!currentUser) return null;
    
    switch (activeTab) {
      case "DASHBOARD":
        return (
          <DashboardView
            patients={patients}
            doctors={doctors}
            appointments={appointments}
            bills={bills}
            logs={logs}
            onNavigateTab={setActiveTab}
          />
        );
      case "PATIENTS":
        return (
          <PatientView
            patients={patients}
            onAddPatient={handleAddPatient}
            onUpdatePatient={handleUpdatePatient}
            onDeletePatient={handleDeletePatient}
            currentUser={currentUser}
            addSystemLog={addSystemLog}
          />
        );
      case "DOCTORS":
        return (
          <DoctorView
            doctors={doctors}
            onAddDoctor={handleAddDoctor}
            onUpdateDoctor={handleUpdateDoctor}
            onDeleteDoctor={handleDeleteDoctor}
            currentUser={currentUser}
            addSystemLog={addSystemLog}
          />
        );
      case "APPOINTMENTS":
        return (
          <AppointmentView
            appointments={appointments}
            patients={patients}
            doctors={doctors}
            onBookAppointment={handleBookAppointment}
            onUpdateAppointment={handleUpdateAppointment}
            onCancelAppointment={handleCancelAppointment}
            currentUser={currentUser}
            addSystemLog={addSystemLog}
          />
        );
      case "BILLING":
        return (
          <BillingView
            bills={bills}
            patients={patients}
            onAddBill={handleAddBill}
            onUpdatePaymentStatus={handleUpdatePaymentStatus}
            currentUser={currentUser}
            addSystemLog={addSystemLog}
          />
        );
      case "DEVELOPER HUB":
        return <CodeHubView />;
      case "SYSTEM BACKUP":
        return (
          <BackupHubView
            patients={patients}
            doctors={doctors}
            appointments={appointments}
            bills={bills}
            currentUser={currentUser}
            addSystemLog={addSystemLog}
            onFactoryReset={handleFactoryReset}
          />
        );
      default:
        return <div className="p-8">View Unresolved</div>;
    }
  };

  // If session is empty, render multirole Login Screen form overlays
  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen w-screen bg-slate-100 overflow-hidden font-sans select-none selection:bg-blue-500 selection:text-white" style={{ id: "app-container" }} id="app-container">
      {/* 1. LEFT SIDEBAR NAVIGATION BAR */}
      <aside className="w-64 bg-slate-900 flex flex-col justify-between shrink-0 border-r border-slate-950" id="app-sidebar-rail">
        <div className="flex flex-col flex-1">
          {/* Clinical Workspace logo banner */}
          <div className="p-6 bg-slate-950/80 border-b border-slate-950 flex items-center justify-between" id="sidebar-logo-block">
            <div className="flex items-center gap-2.5">
              <div className="bg-blue-500/10 p-1.5 rounded-lg border border-blue-500/25">
                <Activity className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h1 className="text-sm font-extrabold tracking-wider text-slate-100 uppercase font-sans">
                  St. Gregory
                </h1>
                <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest block font-mono">
                  Clinic OS v1.2
                </span>
              </div>
            </div>
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" title="Database Connected" />
          </div>

          {/* Navigation route triggers list */}
          <nav className="p-4 space-y-1.5 flex-1 overflow-y-auto styled-scrollbar" id="sidebar-nav">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-3 block mb-2.5">
              Hospitals Modules
            </span>

            {[
              { id: "DASHBOARD", label: "Executive Dashboard", icon: LayoutDashboard, style: "hover:bg-slate-800 text-slate-400 hover:text-slate-100", activeStyle: "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-lg hover:bg-blue-600/15 hover:text-blue-400" },
              { id: "PATIENTS", label: "Patient Registry", icon: Users, style: "hover:bg-slate-800 text-slate-400 hover:text-slate-100", activeStyle: "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-lg hover:bg-blue-600/15 hover:text-blue-400" },
              { id: "DOCTORS", label: "Doctor Roster", icon: Stethoscope, style: "hover:bg-slate-800 text-slate-400 hover:text-slate-100", activeStyle: "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-lg hover:bg-blue-600/15 hover:text-blue-400" },
              { id: "APPOINTMENTS", label: "Appointment Planner", icon: Calendar, style: "hover:bg-slate-800 text-slate-400 hover:text-slate-100", activeStyle: "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-lg hover:bg-blue-600/15 hover:text-blue-400" },
              { id: "BILLING", label: "Billing & Revenue", icon: Receipt, style: "hover:bg-slate-800 text-slate-400 hover:text-slate-100", activeStyle: "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-lg hover:bg-blue-600/15 hover:text-blue-400" },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 py-2.5 px-3.5 text-xs font-semibold cursor-pointer transition-all duration-150 ${
                    isActive ? tab.activeStyle : tab.style
                  }`}
                  id={`side-btn-${tab.id.toLowerCase()}`}
                >
                  <TabIcon className="w-4.5 h-4.5 text-inherit" />
                  <span>{tab.label}</span>
                </button>
              );
            })}

            {/* Separator line */}
            <div className="border-t border-slate-800/80 my-4" />

            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-3 block mb-2.5">
              Developer Settings
            </span>

            {[
              { id: "DEVELOPER HUB", label: "Java Swing IDE", icon: Terminal, style: "hover:bg-slate-800 text-indigo-300 hover:bg-indigo-950/10 hover:text-indigo-200", activeStyle: "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-lg font-bold hover:bg-blue-600/15" },
              { id: "SYSTEM BACKUP", label: "MySQL Dump Option", icon: Database, style: "hover:bg-slate-800 text-sky-400 hover:bg-sky-950/10 hover:text-sky-300", activeStyle: "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-lg font-bold hover:bg-blue-600/15" },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 py-2.5 px-3.5 text-xs font-bold cursor-pointer transition-all duration-150 ${
                    isActive ? tab.activeStyle : tab.style
                  }`}
                  id={`side-btn-${tab.id.replace(" ", "-").toLowerCase()}`}
                >
                  <TabIcon className="w-4.5 h-4.5 text-inherit" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Account session footer */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-950 text-left" id="sidebar-auth-indicator">
          <div className="flex items-center justify-between gap-2.5" id="user-info-section">
            <div className="space-y-0.5 truncate flex-1 leading-snug">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                Active Session Account
              </span>
              <p className="text-xs font-bold text-slate-200 truncate">{currentUser.name}</p>
              <p className="text-[10px] font-bold text-blue-400 font-mono tracking-wide">
                Role: {currentUser.role}
              </p>
            </div>
            
            <button
              onClick={handleLogout}
              className="bg-slate-820 hover:bg-rose-950/20 border border-slate-800 hover:border-rose-900/30 text-slate-400 hover:text-rose-400 p-2 rounded-lg transition-all cursor-pointer"
              title="Lock terminal and signout"
              id="btn-logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN WORKING PAGE CANVAS */}
      <main className="flex-1 flex flex-col min-w-0" id="app-workspace-body">
        {/* Top workspace banner header */}
        <header className="bg-white border-b border-slate-200/90 h-16 shrink-0 flex items-center justify-between px-8 relative" id="workspace-header">
          <div className="flex items-center gap-3 pr-8 truncate text-left" id="header-view-identifier">
            <span className="text-[10px] font-extrabold text-slate-400 font-mono uppercase bg-slate-50 border px-2 py-1 rounded">
              Route Engine
            </span>
            <ChevronRight className="w-4.5 h-4.5 text-slate-350" />
            <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider font-mono">
              {activeTab === "DEVELOPER HUB"
                ? "Java Swing MVC Code Explorer"
                : activeTab === "SYSTEM BACKUP"
                ? "Database Setup & Backup Workspace"
                : `${activeTab} Workspace Module`}
            </h2>
          </div>

          {/* Quick widget elements (Clock & quick tags) */}
          <div className="flex items-center gap-6" id="header-quick-widgets">
            {/* Live Clock */}
            <div className="flex items-center gap-2 text-xs font-bold font-mono text-slate-700 bg-slate-50 border p-2 px-3 rounded-lg border-slate-250/20" id="sys-clock">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{timeStr || "07:41:59 Z"}</span>
            </div>

            <div className="text-right leading-snug hidden md:block" id="header-user-tag">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                System Context
              </span>
              <span className="text-xs font-semibold text-slate-750">
                Authorized: {currentUser.username}
              </span>
            </div>
          </div>
        </header>

        {/* Central working tab views dynamic canvas */}
        <div className="flex-1 overflow-y-auto p-8 styled-scrollbar bg-slate-50/50" id="workspace-canvas">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
}
