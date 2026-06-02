/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Users, Stethoscope, Calendar, Receipt, TrendingUp, Activity, CheckCircle, Clock } from "lucide-react";
import { Patient, Doctor, Appointment, Bill, SystemLog } from "../types";

interface DashboardViewProps {
  patients: Patient[];
  doctors: Doctor[];
  appointments: Appointment[];
  bills: Bill[];
  logs: SystemLog[];
  onNavigateTab: (tab: string) => void;
}

export default function DashboardView({
  patients,
  doctors,
  appointments,
  bills,
  logs,
  onNavigateTab,
}: DashboardViewProps) {
  // 1. Dynamic Calculations linked to state
  const totalPatients = patients.length;
  const totalDoctors = doctors.length;
  
  const todayStr = useMemo(() => {
    return new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  }, []);

  const todayAppointments = useMemo(() => {
    return appointments.filter((app) => app.date === todayStr);
  }, [appointments, todayStr]);

  const rawRevenue = useMemo(() => {
    return bills
      .filter((b) => b.status === "Paid")
      .reduce((sum, b) => sum + b.totalAmount, 0);
  }, [bills]);

  const formattedRevenue = useMemo(() => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(rawRevenue);
  }, [rawRevenue]);

  // Statistics summaries by medical division
  const departmentCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    doctors.forEach((d) => {
      counts[d.department] = (counts[d.department] || 0) + 1;
    });
    return Object.entries(counts);
  }, [doctors]);

  // Percentage estimations for ICU and General Bed Occupancies
  const icuOccupancy = 78; // % simulated standard
  const urgentQueue = todayAppointments.filter((app) => app.status === "Scheduled").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-blue-500 selection:text-white" id="dashboard-view-root">
      {/* Metrics Banner Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" id="stats-banner-cards-grid">
        {/* Dynamic Card 1: Total Patients */}
        <div
          onClick={() => onNavigateTab("PATIENTS")}
          className="bg-white border border-slate-200/90 rounded-xl p-5 hover:border-blue-500/40 hover:shadow-lg hover:shadow-slate-100 cursor-pointer transition-all duration-300 group flex items-start justify-between"
          id="stats-card-patients"
        >
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
              Total Patients Registry
            </p>
            <h3 className="text-3xl font-bold font-sans text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
              {totalPatients}
            </h3>
            <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-medium inline-block">
              +12% this month
            </span>
          </div>
          <div className="bg-blue-500/10 text-blue-600 p-2.5 rounded-lg border border-blue-500/20">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Dynamic Card 2: Total Doctors */}
        <div
          onClick={() => onNavigateTab("DOCTORS")}
          className="bg-white border border-slate-200/90 rounded-xl p-5 hover:border-sky-500/40 hover:shadow-lg hover:shadow-slate-100 cursor-pointer transition-all duration-300 group flex items-start justify-between"
          id="stats-card-doctors"
        >
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
              Doctors & Staff
            </p>
            <h3 className="text-3xl font-bold font-sans text-slate-900 leading-tight group-hover:text-sky-600 transition-colors">
              {totalDoctors}
            </h3>
            <span className="text-[10px] bg-sky-50 text-sky-700 px-2 py-0.5 rounded font-medium inline-block">
              {doctors.filter((d) => d.availability === "Active" || d.availability === "On Duty").length} On Duty Now
            </span>
          </div>
          <div className="bg-sky-500/10 text-sky-600 p-2.5 rounded-lg border border-sky-500/20">
            <Stethoscope className="w-5 h-5" />
          </div>
        </div>

        {/* Dynamic Card 3: Appointments Today */}
        <div
          onClick={() => onNavigateTab("APPOINTMENTS")}
          className="bg-white border border-slate-200/90 rounded-xl p-5 hover:border-violet-500/40 hover:shadow-lg hover:shadow-slate-100 cursor-pointer transition-all duration-300 group flex items-start justify-between"
          id="stats-card-appointments"
        >
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
              Today's Schedule
            </p>
            <h3 className="text-3xl font-bold font-sans text-slate-900 leading-tight group-hover:text-violet-600 transition-colors">
              {todayAppointments.length}
            </h3>
            <span className="text-[10px] bg-violet-50 text-violet-700 px-2 py-0.5 rounded font-medium inline-block">
              {urgentQueue} Pending queues
            </span>
          </div>
          <div className="bg-violet-500/10 text-violet-600 p-2.5 rounded-lg border border-violet-500/20">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        {/* Dynamic Card 4: Simulated Cumulative Invoices Revenue */}
        <div
          onClick={() => onNavigateTab("BILLING")}
          className="bg-white border border-slate-200/90 rounded-xl p-5 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-slate-100 cursor-pointer transition-all duration-300 group flex items-start justify-between"
          id="stats-card-revenue"
        >
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
              Payments Summary
            </p>
            <h3 className="text-3xl font-bold font-sans text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
              {formattedRevenue}
            </h3>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-medium inline-block">
              {bills.filter((b) => b.status === "Unpaid").length} Outstanding invoices
            </span>
          </div>
          <div className="bg-indigo-500/10 text-indigo-600 p-2.5 rounded-lg border border-indigo-500/20">
            <Receipt className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Double Panel Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-bottom-grid">
        {/* Left Double Section: ICU stats & Recent Activity Log Stream */}
        <div className="lg:col-span-2 space-y-6" id="dashboard-left-deck">
          {/* Clinical Division Bed Cap and ICU Stats widget */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-6" id="icu-occupancy-panel">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-500" /> Operational Cap Indices
              </h4>
              <span className="text-xs font-medium text-slate-500">Live Status Stream: Nominal</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="icu-bento-grid">
              <div className="space-y-3 p-4 bg-slate-50 rounded-lg border border-slate-100" id="occupancy-bento-icu">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700">ICU Bed Occupancy</span>
                  <span className="font-bold text-rose-600">{icuOccupancy}% occupied</span>
                </div>
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-rose-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${icuOccupancy}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500">Occupied: 14/18 beds (Level 1 Trauma)</p>
              </div>

              <div className="space-y-3 p-4 bg-slate-50 rounded-lg border border-slate-100" id="occupancy-bento-emergencies">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700">Inpatient Ward Occupancy</span>
                  <span className="font-bold text-blue-600">62% occupied</span>
                </div>
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-500 h-full rounded-full transition-all duration-500"
                    style={{ width: "62%" }}
                  />
                </div>
                <p className="text-[10px] text-slate-500">Occupied: 71/115 general-care wards</p>
              </div>
            </div>
          </div>

          {/* Activity Logs Stream */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-6" id="recent-logs-panel">
            <div className="flex justify-between items-center mb-5">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" /> Audit Logs & Clinical Activities
              </h4>
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded font-mono">
                {logs.length} Actions Recorded
              </span>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 styled-scrollbar" id="logs-listings-stream">
              {logs.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs" id="no-logs">
                  No system log operations registered.
                </div>
              ) : (
                logs.map((log) => {
                  let badgeColor = "bg-slate-50 text-slate-600 border-slate-100";
                  if (log.type === "success") badgeColor = "bg-blue-50 text-blue-700 border-blue-100";
                  if (log.type === "warning") badgeColor = "bg-amber-50 text-amber-700 border-amber-100";
                  if (log.type === "error") badgeColor = "bg-rose-50 text-rose-700 border-rose-100";

                  return (
                    <div
                      key={log.id}
                      className="border border-slate-100 hover:bg-slate-50/50 p-3.5 rounded-lg transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                      id={`log-item-${log.id}`}
                    >
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-800 leading-relaxed">
                          {log.action}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                          <span className="font-bold text-slate-700">{log.user}</span>
                          <span>&bull;</span>
                          <span>Role: {log.role}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-start md:self-center">
                        <span className={`px-2 py-0.5 rounded-full border ${badgeColor} text-[10px] font-medium font-mono uppercase`}>
                          {log.type}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {log.timestamp.split("T")[1].slice(0, 5)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Section: Doctor Departments Allocations */}
        <div className="space-y-6" id="dashboard-right-deck">
          <div className="bg-white border border-slate-200/90 rounded-xl p-6 h-full flex flex-col justify-between" id="departments-panel">
            <div>
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2 mb-6">
                <CheckCircle className="w-4 h-4 text-sky-500" /> Faculty Breakdown by Dept.
              </h4>

              <div className="space-y-4" id="departments-list">
                {departmentCounts.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs" id="no-departments">
                    No active departments registered yet.
                  </div>
                ) : (
                  departmentCounts.map(([dept, count]) => {
                    const percentage = Math.min(100, (count / totalDoctors) * 100);
                    return (
                      <div className="space-y-1.5" key={dept} id={`dept-${dept.toLowerCase()}`}>
                        <div className="flex justify-between items-center text-xs text-slate-700">
                          <span className="font-semibold">{dept}</span>
                          <span className="font-mono text-slate-500 font-bold">
                            {count} {count === 1 ? "Doctor" : "Doctors"} ({Math.round(percentage)}%)
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-sky-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col gap-2.5" id="quick-actions-panel">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                Workspace Quick Anchors
              </span>
              <div className="grid grid-cols-2 gap-2" id="quick-links">
                <button
                  onClick={() => onNavigateTab("PATIENTS")}
                  className="bg-blue-50 text-left hover:bg-blue-100/70 border border-blue-100 transition-colors p-3 rounded-lg text-xs font-semibold text-blue-800 cursor-pointer"
                >
                  Patients Roster
                </button>
                <button
                  onClick={() => onNavigateTab("APPOINTMENTS")}
                  className="bg-violet-50 text-left hover:bg-violet-100/70 border border-violet-100 transition-colors p-3 rounded-lg text-xs font-semibold text-violet-800 cursor-pointer"
                >
                  Book Appointment
                </button>
                <button
                  onClick={() => onNavigateTab("BILLING")}
                  className="bg-indigo-50 text-left hover:bg-indigo-100/70 border border-indigo-100 transition-colors p-3 rounded-lg text-xs font-semibold text-indigo-800 cursor-pointer"
                >
                  Generate Invoice
                </button>
                <button
                  onClick={() => onNavigateTab("DEVELOPER HUB")}
                  className="bg-slate-50 text-left hover:bg-slate-100/70 border border-slate-200/60 transition-colors p-3 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  Java Source IDE
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
