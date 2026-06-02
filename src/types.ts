/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = "Admin" | "Doctor" | "Receptionist";

export interface User {
  id: string;
  username: string;
  role: UserRole;
  name: string;
  email: string;
}

export interface Patient {
  id: string; // Auto-generated ID, e.g., PAT-001
  name: string;
  age: number;
  gender: string;
  contact: string;
  address: string;
  medicalHistory: string;
  dateCreated: string;
}

export interface Doctor {
  id: string; // Auto-generated ID, e.g., DOC-001
  name: string;
  department: string;
  specialization: string;
  contact: string;
  email: string;
  availability: "Active" | "On Duty" | "On Leave" | "Off Duty";
}

export interface Appointment {
  id: string; // Auto-generated ID, e.g., APP-001
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: "Scheduled" | "Completed" | "Cancelled";
  reason: string;
}

export interface Bill {
  id: string; // Auto-generated ID, e.g., BIL-001
  patientId: string;
  patientName: string;
  date: string;
  consultationCharges: number;
  medicineCharges: number;
  taxRate: number; // e.g. 0.15 (15%)
  taxAmount: number;
  totalAmount: number;
  status: "Paid" | "Unpaid";
  paymentMethod: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  type: "info" | "success" | "warning" | "error";
}
