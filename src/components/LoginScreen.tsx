/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ShieldCheck, UserCheck, Stethoscope, Lock, Key, Mail, RefreshCw } from "lucide-react";
import { UserRole, User } from "../types";

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [role, setRole] = useState<UserRole>("Admin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Default credentials to make it easy for testing
  const getDefaultCredentials = () => {
    switch (role) {
      case "Admin":
        return { user: "admin", pass: "admin123", name: "Dr. Adrian Sterling", email: "admin@stgregory.org" };
      case "Doctor":
        return { user: "doctor_smith", pass: "admin123", name: "Dr. Alexander Smith", email: "asmith@stgregory.org" };
      case "Receptionist":
        return { user: "reception_ann", pass: "admin123", name: "Ann Parker", email: "aparker@stgregory.org" };
    }
  };

  const handleAutofill = () => {
    const creds = getDefaultCredentials();
    setUsername(creds.user);
    setPassword(creds.pass);
    setErrorMsg("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!username.trim() || !password.trim()) {
      setErrorMsg("Please fill in both the identity account name and secure key password.");
      return;
    }

    setIsSubmitting(true);

    // Dynamic verification simulation (matches Java seeds)
    setTimeout(() => {
      const creds = getDefaultCredentials();
      if (
        username.toLowerCase() === creds.user.toLowerCase() &&
        password === creds.pass
      ) {
        onLoginSuccess({
          id: role === "Admin" ? "USR-001" : role === "Doctor" ? "USR-002" : "USR-003",
          username: creds.user,
          name: creds.name,
          role: role,
          email: creds.email,
        });
      } else {
        setErrorMsg("Failed matching security context details! Verify identity role and key combination.");
      }
      setIsSubmitting(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 selection:bg-blue-500 selection:text-white" style={{ id: "login-screen-root" }} id="login-screen-root">
      {/* Background Graphic Accents */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#0f172a_0%,#020617_100%)] overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="relative w-full max-w-[450px] bg-slate-800 border border-slate-700/65 rounded-2xl shadow-2xl p-8 backdrop-blur-md" id="login-box-container">
        {/* Hospital Branding Header */}
        <div className="text-center mb-8" id="login-brand-header">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400 mb-4" id="login-brand-icon">
            <Stethoscope className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white font-sans" id="login-brand-name">
            ST. GREGORY SYSTEM
          </h1>
          <p className="text-xs text-slate-400 mt-1" id="login-brand-tagline">
            Hospital Command & Administrative Interface
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" id="login-form">
          {/* Role Choice Tab Segment */}
          <div className="space-y-1.5" id="role-selection-group">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              Authority Role Context
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950/60 rounded-lg border border-slate-700/40" id="role-tabs-grid">
              {(["Admin", "Doctor", "Receptionist"] as UserRole[]).map((r) => {
                const isActive = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRole(r);
                      setUsername("");
                      setPassword("");
                      setErrorMsg("");
                    }}
                    className={`text-xs py-2 font-medium rounded-md transition-all duration-200 ${
                      isActive
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                    }`}
                    id={`role-tab-btn-${r.toLowerCase()}`}
                  >
                    {r}
                  </button>
                );
              })}
            </div>
          </div>

          {/* User Account Field */}
          <div className="space-y-1.5" id="username-field-group">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                User Identity Name
              </label>
              <button
                type="button"
                onClick={handleAutofill}
                className="text-[10px] font-medium text-blue-400 hover:text-blue-300 transition-all flex items-center gap-1 cursor-pointer"
                id="login-autofill-btn"
              >
                <RefreshCw className="w-3 h-3" /> Autofill Default
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <UserCheck className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrorMsg("");
                }}
                placeholder={`Name e.g. ${getDefaultCredentials().user}`}
                className="w-full bg-slate-950/50 text-sm text-slate-100 placeholder:text-slate-600 border border-slate-700/80 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                id="login-username-input"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5" id="password-field-group">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Secure Password Key
              </label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Key className="w-4 h-4" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMsg("");
                }}
                placeholder="••••••••••••"
                className="w-full bg-slate-950/50 text-sm text-slate-100 placeholder:text-slate-600 border border-slate-700/80 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                id="login-password-input"
              />
            </div>
          </div>

          {/* Validation Messages */}
          {errorMsg && (
            <div className="text-xs bg-rose-500/10 text-rose-400 p-3 rounded-lg border border-rose-500/20 leading-relaxed font-medium animate-headshake" id="login-validation-error">
              {errorMsg}
            </div>
          )}

          {/* Submit Action Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-blue-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
            id="login-submit-button"
          >
            <Lock className="w-4 h-4" />
            {isSubmitting ? "Verifying Authorization..." : "Authorize Identity Connection"}
          </button>
        </form>

        {/* Info Credentials Guide Footer */}
        <div className="mt-8 pt-6 border-t border-slate-700/40 text-center" id="login-footer-guidelog">
          <p className="text-[10px] font-semibold text-slate-500 mb-2 uppercase tracking-wider">
            Seeding Security Logins (Test Bed)
          </p>
          <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400 max-w-xs mx-auto text-left" id="login-scenarios-seed">
            <span className="font-semibold text-slate-500">Admin:</span>
            <span>admin &rarr; admin123</span>
            <span className="font-semibold text-slate-500">Doctor:</span>
            <span>doctor_smith &rarr; admin123</span>
            <span className="font-semibold text-slate-500">Receptionist:</span>
            <span>reception_ann &rarr; admin123</span>
          </div>
        </div>
      </div>
    </div>
  );
}
