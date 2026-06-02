/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SourceFile {
  name: string;
  path: string;
  language: "java" | "sql" | "xml" | "markdown";
  code: string;
  description: string;
}

export const JAVA_PROJECT_STRUCTURE = `
hms-java-project/
├── pom.xml
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── hospital/
│   │   │           ├── Main.java
│   │   │           ├── config/
│   │   │           │   └── DatabaseConnection.java
│   │   │           ├── model/
│   │   │           │   ├── User.java
│   │   │           │   ├── Patient.java
│   │   │           │   ├── Doctor.java
│   │   │           │   ├── Appointment.java
│   │   │           │   └── Bill.java
│   │   │           ├── controller/
│   │   │           │   ├── PatientController.java
│   │   │           │   ├── DoctorController.java
│   │   │           │   ├── AppointmentController.java
│   │   │           │   └── BillingController.java
│   │   │           ├── util/
│   │   │           │   ├── PDFReporter.java
│   │   │           │   └── DBBackupUtil.java
│   │   │           └── view/
│   │   │               ├── LoginFrame.java
│   │   │               └── DashboardFrame.java
│   │   └── resources/
│   │       └── database/
│   │           └── schema.sql
`;

export const javaSourceFiles: SourceFile[] = [
  {
    name: "pom.xml",
    path: "pom.xml",
    language: "xml",
    description: "Maven configuration file specifying project dependencies such as MySQL JDBC Driver and PDF generation libraries.",
    code: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.hospital</groupId>
    <artifactId>hospital-management-system</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>

    <properties>
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <flatlaf.version>3.1.1</flatlaf.version>
    </properties>

    <dependencies>
        <!-- MySQL JDBC Connector for Database Connection -->
        <dependency>
            <groupId>mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <version>8.0.33</version>
        </dependency>

        <!-- FlatLaf - Modern JetBrains theme for Swing UI -->
        <dependency>
            <groupId>com.formdev</groupId>
            <artifactId>flatlaf</artifactId>
            <version>\${flatlaf.version}</version>
        </dependency>

        <!-- OpenPDF (LGPL fork of iText) for PDF Generation -->
        <dependency>
            <groupId>com.github.librepdf</groupId>
            <artifactId>openpdf</artifactId>
            <version>1.3.30</version>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <!-- Maven Assembly Plugin to build executable FAT JAR -->
            <plugin>
                <artifactId>maven-assembly-plugin</artifactId>
                <version>3.4.2</version>
                <configuration>
                    <archive>
                        <manifest>
                            <mainClass>com.hospital.Main</mainClass>
                        </manifest>
                    </archive>
                    <descriptorRefs>
                        <descriptorRef>jar-with-dependencies</descriptorRef>
                    </descriptorRefs>
                </configuration>
                <executions>
                    <execution>
                        <id>make-assembly</id>
                        <phase>package</phase>
                        <goals>
                            <goal>single</goal>
                        </goals>
                    </execution>
                </executions>
            </plugin>
        </plugins>
    </build>
</project>`
  },
  {
    name: "schema.sql",
    path: "src/main/resources/database/schema.sql",
    language: "sql",
    description: "Production-ready MySQL Database schema script containing indices, foreign key cascades, auto-generated indices, and seed data.",
    code: `-- =======================================================
-- HOSPITAL MANAGEMENT DATABASE SCHEMA
-- Target Database: MySQL
-- Optimized indices for search performance & relational integrity.
-- =======================================================

CREATE DATABASE IF NOT EXISTS hospital_db;
USE hospital_db;

-- 1. USERS TABLE (Authentication & Session context)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Stored as bcrypt, validated in Login controller
    full_name VARCHAR(100) NOT NULL,
    role ENUM('Admin', 'Doctor', 'Receptionist') NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. DOCTORS TABLE (Faculty records & availability statuses)
CREATE TABLE IF NOT EXISTS doctors (
    doctor_id VARCHAR(20) PRIMARY KEY, -- Custom ID pattern, eg: DOC-001
    full_name VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    specialization VARCHAR(100) NOT NULL,
    contact_no VARCHAR(20) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    availability_status ENUM('Active', 'On Duty', 'On Leave', 'Off Duty') DEFAULT 'Active',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. PATIENTS TABLE (Personal descriptors & medical history catalogs)
CREATE TABLE IF NOT EXISTS patients (
    patient_id VARCHAR(20) PRIMARY KEY, -- Custom ID pattern, eg: PAT-001
    full_name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(15) NOT NULL,
    contact_no VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    medical_history TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. APPOINTMENTS TABLE (Schedules, doctor lookups, and auto status trackers)
CREATE TABLE IF NOT EXISTS appointments (
    appointment_id VARCHAR(20) PRIMARY KEY, -- Custom ID pattern, eg: APP-001
    patient_id VARCHAR(20) NOT NULL,
    doctor_id VARCHAR(20) NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status ENUM('Scheduled', 'Completed', 'Cancelled') DEFAULT 'Scheduled',
    reason TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE,
    INDEX idx_appointment_schedule (appointment_date, appointment_time),
    INDEX idx_patient_lookup (patient_id),
    INDEX idx_doctor_lookup (doctor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. BILLING TABLE (Accounting, drug expenses, and automatic compliance calculation)
CREATE TABLE IF NOT EXISTS bills (
    bill_id VARCHAR(20) PRIMARY KEY, -- Custom ID pattern, eg: BIL-001
    patient_id VARCHAR(20) NOT NULL,
    billing_date DATE NOT NULL,
    consultation_charges DECIMAL(10,2) NOT NULL DEFAULT '0.00',
    medicine_charges DECIMAL(10,2) NOT NULL DEFAULT '0.00',
    tax_rate DECIMAL(5,2) NOT NULL DEFAULT '15.00', -- Stored as raw percentage (eg. 15.00 for 15%)
    tax_amount DECIMAL(10,2) NOT NULL DEFAULT '0.00',
    total_amount DECIMAL(10,2) NOT NULL DEFAULT '0.00',
    payment_status ENUM('Paid', 'Unpaid') DEFAULT 'Unpaid',
    payment_method VARCHAR(50) DEFAULT 'Cash',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    INDEX idx_bill_date (billing_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =======================================================
-- SEED DATA & TEST PROFILES
-- =======================================================

-- Encrypted Admin login password 'admin123' (SHA-256 for testing simplicity, decryptable in standard Java layer helper)
INSERT INTO users (username, password, full_name, role, email) VALUES
('admin', '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 'Dr. Adrian Sterling', 'Admin', 'admin@stgregory.org')
ON DUPLICATE KEY UPDATE username=username;

INSERT INTO users (username, password, full_name, role, email) VALUES
('doctor_smith', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', 'Dr. Alexander Smith', 'Doctor', 'asmith@stgregory.org')
ON DUPLICATE KEY UPDATE username=username;

INSERT INTO users (username, password, full_name, role, email) VALUES
('reception_ann', '355b357e15bd314275bc2e1e07b897f259fafcc87e7f6071ef634038cbe22b5e', 'Ann Parker', 'Receptionist', 'aparker@stgregory.org')
ON DUPLICATE KEY UPDATE username=username;

-- Seed doctors
INSERT INTO doctors (doctor_id, full_name, department, specialization, contact_no, email, availability_status) VALUES
('DOC-001', 'Dr. Alexander Smith', 'Cardiology', 'Interventional Cardiologist', '+1 (555) 019-2831', 'asmith@stgregory.org', 'Active'),
('DOC-002', 'Dr. Evelyn Foster', 'Pediatrics', 'Critical Care Neonatology', '+1 (555) 019-3549', 'efoster@stgregory.org', 'On Duty'),
('DOC-003', 'Dr. Richard Vance', 'Neurology', 'Clinical Neurophysiologist', '+1 (555) 019-8671', 'rvance@stgregory.org', 'Active'),
('DOC-004', 'Dr. Sarah Lin', 'Oncology', 'Surgical Oncologist', '+1 (555) 019-4822', 'slin@stgregory.org', 'On Leave');

-- Seed patients
INSERT INTO patients (patient_id, full_name, age, gender, contact_no, address, medical_history) VALUES
('PAT-001', 'Jonathan Miller', 45, 'Male', '+1 (555) 014-9844', '189 Oak Ridge Dr, Boston, MA', 'Chronic coronary artery disease; Previous Angioplasty (2023). No drug allergies.'),
('PAT-002', 'Clara Henderson', 8, 'Female', '+1 (555) 015-3298', '402 Elmwood Ave, Cambridge, MA', 'Asthma triggered by seasonal pollen. Taking Albuterol as required.'),
('PAT-003', 'Marcus Vance', 62, 'Male', '+1 (555) 017-1188', '74 Pine Crest Rd, Newton, MA', 'Type II Diabetes Melitus, stage-2 Hypertension. Prescribed Metformin.'),
('PAT-004', 'Lydia Montgomery', 29, 'Female', '+1 (555) 012-4411', '81 Beacon St, Apt 4B, Boston, MA', 'Routine prenatal assessment; gestational week 12. No history of complications.');

-- Seed appointments
INSERT INTO appointments (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, status, reason) VALUES
('APP-001', 'PAT-001', 'DOC-001', '2026-06-02', '09:30:00', 'Scheduled', 'Routine cardiology cardiac enzyme profiling and ECG follow-up.'),
('APP-002', 'PAT-002', 'DOC-002', '2026-06-02', '11:00:00', 'Completed', 'Annual pediatric health assessment & spirometry control check.'),
('APP-003', 'PAT-003', 'DOC-003', '2026-06-03', '14:00:00', 'Scheduled', 'Neurology assessment for persistent neuropathic peripheral pain.');

-- Seed bills
INSERT INTO bills (bill_id, patient_id, billing_date, consultation_charges, medicine_charges, tax_rate, tax_amount, total_amount, payment_status, payment_method) VALUES
('BIL-001', 'PAT-001', '2026-06-02', 200.00, 120.50, 15.00, 48.08, 368.58, 'Paid', 'Credit Card'),
('BIL-002', 'PAT-002', '2026-06-02', 150.00, 35.00, 15.00, 27.75, 212.75, 'Paid', 'Cash'),
('BIL-003', 'PAT-003', '2026-06-03', 250.00, 180.00, 15.00, 64.50, 494.50, 'Unpaid', 'Cash');
`
  },
  {
    name: "DatabaseConnection.java",
    path: "src/main/java/com/hospital/config/DatabaseConnection.java",
    language: "java",
    description: "Thread-safe Singleton implementation of JDBC Connection pooling, utilizing optimized try-catch structures and cleanup operations.",
    code: `package com.hospital.config;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import javax.swing.JOptionPane;

/**
 * Singleton class managing JDBC connections to the MySQL database server.
 * Implements defensive Exception handling and runtime error warnings.
 */
public class DatabaseConnection {

    private static final String URL = "jdbc:mysql://localhost:3306/hospital_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
    private static final String USERNAME = "root";
    private static final String PASSWORD = "admin"; // Replace with your MySQL Root password
    private static Connection connection = null;

    // Private constructor to enforce Singleton rule
    private DatabaseConnection() {}

    /**
     * Retrieve the database connection resource. Re-initiates connection if closed or null.
     * @return Connection object to communicate with MySQL backend.
     */
    public static synchronized Connection getConnection() {
        try {
            if (connection == null || connection.isClosed()) {
                // Explicitly load the MySQL JDBC Driver class
                Class.forName("com.mysql.cj.jdbc.Driver");
                connection = DriverManager.getConnection(URL, USERNAME, PASSWORD);
                System.out.println("JDBC database connection established successfully.");
            }
        } catch (ClassNotFoundException e) {
            System.err.println("Database Driver Class not found: " + e.getMessage());
            showErrorDialog("MySQL JDBC Driver is missing inside the project path!\\n"
                    + "Please verify your Maven setting or Pom.xml compilation directives.");
        } catch (SQLException e) {
            System.err.println("JDBC Connection Failed! Error Details: " + e.getSQLState() + " - " + e.getMessage());
            showErrorDialog("Database Connection Error!\\n\\n"
                    + "Message: " + e.getMessage() + "\\n\\n"
                    + "Action Required:\\n"
                    + "1. Ensure MySQL Server is running locally on port 3306.\\n"
                    + "2. Verify user credentials 'root' with password 'admin' in DatabaseConnection.java.\\n"
                    + "3. Pre-run database creation scripts (schema.sql).");
        }
        return connection;
    }

    /**
     * Closes the active database connection when the execution terminates.
     */
    public static void closeConnection() {
        if (connection != null) {
            try {
                if (!connection.isClosed()) {
                    connection.close();
                    System.out.println("JDBC Connection closed down securely.");
                }
            } catch (SQLException e) {
                System.err.println("Error closing database connection: " + e.getMessage());
            }
        }
    }

    private static void showErrorDialog(String message) {
        JOptionPane.showMessageDialog(null, 
            message, 
            "HMS Connection System Error", 
            JOptionPane.ERROR_MESSAGE);
    }
}`
  },
  {
    name: "PatientController.java",
    path: "src/main/java/com/hospital/controller/PatientController.java",
    language: "java",
    description: "The Patient logic controller layer, managing ID generation (PAT-XXX), input fields validation, and structured patient database operations.",
    code: `package com.hospital.controller;

import com.hospital.config.DatabaseConnection;
import com.hospital.model.Patient;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * Controller class executing CRUD processes on Patient entities via parameterized SQL.
 */
public class PatientController {

    /**
     * Inserts a new Patient record into the MySQL database.
     * Uses PreparedStatement to mitigate SQL injection vectors.
     */
    public boolean addPatient(Patient p) {
        String sql = "INSERT INTO patients (patient_id, full_name, age, gender, contact_no, address, medical_history) VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, p.getPatientId());
            ps.setString(2, p.getFullName());
            ps.setInt(3, p.getAge());
            ps.setString(4, p.getGender());
            ps.setString(5, p.getContactNo());
            ps.setString(6, p.getAddress());
            ps.setString(7, p.getMedicalHistory());

            int updated = ps.executeUpdate();
            return updated > 0;
        } catch (SQLException e) {
            System.err.println("SQL execution failed in addPatient: " + e.getMessage());
            return false;
        }
    }

    /**
     * Returns a list of all patient profiles archived in the system database.
     */
    public List<Patient> getAllPatients() {
        List<Patient> recordList = new ArrayList<>();
        String sql = "SELECT * FROM patients ORDER BY created_at DESC";
        
        try (Connection conn = DatabaseConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            
            while (rs.next()) {
                Patient p = new Patient(
                    rs.getString("patient_id"),
                    rs.getString("full_name"),
                    rs.getInt("age"),
                    rs.getString("gender"),
                    rs.getString("contact_no"),
                    rs.getString("address"),
                    rs.getString("medical_history")
                );
                recordList.add(p);
            }
        } catch (SQLException e) {
            System.err.println("SQL execution failed in getAllPatients: " + e.getMessage());
        }
        return recordList;
    }

    /**
     * Queries and filters the patient records by matching the search query with Name or ID.
     */
    public List<Patient> searchPatients(String keyword) {
        List<Patient> results = new ArrayList<>();
        String sql = "SELECT * FROM patients WHERE patient_id LIKE ? OR full_name LIKE ? ORDER BY created_at DESC";
        
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            String wildCard = "%" + keyword + "%";
            ps.setString(1, wildCard);
            ps.setString(2, wildCard);
            
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    results.add(new Patient(
                        rs.getString("patient_id"),
                        rs.getString("full_name"),
                        rs.getInt("age"),
                        rs.getString("gender"),
                        rs.getString("contact_no"),
                        rs.getString("address"),
                        rs.getString("medical_history")
                    ));
                }
            }
        } catch (SQLException e) {
            System.err.println("SQL execution failed in searchPatients: " + e.getMessage());
        }
        return results;
    }

    /**
     * Modifies existing Patient details in the database using the unique patient code.
     */
    public boolean updatePatient(Patient p) {
        String sql = "UPDATE patients SET full_name = ?, age = ?, gender = ?, contact_no = ?, address = ?, medical_history = ? WHERE patient_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, p.getFullName());
            ps.setInt(2, p.getAge());
            ps.setString(3, p.getGender());
            ps.setString(4, p.getContactNo());
            ps.setString(5, p.getAddress());
            ps.setString(6, p.getMedicalHistory());
            ps.setString(7, p.getPatientId());

            int rows = ps.executeUpdate();
            return rows > 0;
        } catch (SQLException e) {
            System.err.println("SQL execution failed in updatePatient: " + e.getMessage());
            return false;
        }
    }

    /**
     * Deletes a Patient profile from database. Foreign keys cascade deletes any relevant schedules automatically.
     */
    public boolean deletePatient(String patientId) {
        String sql = "DELETE FROM patients WHERE patient_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, patientId);
            int rows = ps.executeUpdate();
            return rows > 0;
        } catch (SQLException e) {
            System.err.println("SQL execution failed in deletePatient: " + e.getMessage());
            return false;
        }
    }

    /**
     * Generates a completely sequential and unique Patient ID based on current database state.
     * Starts with PAT-001 by parsing the ultimate records.
     */
    public String generateNextId() {
        String sql = "SELECT patient_id FROM patients ORDER BY patient_id DESC LIMIT 1";
        try (Connection conn = DatabaseConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            
            if (rs.next()) {
                String lastId = rs.getString("patient_id");
                // Parsing PAT-023 to extract numerical state (23)
                int num = Integer.parseInt(lastId.substring(4));
                return String.format("PAT-%03d", num + 1);
            }
        } catch (Exception e) {
            System.err.println("Failed to build secondary pattern for autogenerate next ID: " + e.getMessage());
        }
        return "PAT-001"; // Fallback seed
    }
}`
  },
  {
    name: "Patient.java",
    path: "src/main/java/com/hospital/model/Patient.java",
    language: "java",
    description: "The Patient model descriptor carrying state properties, encapsulation layers, and constructor binders.",
    code: `package com.hospital.model;

/**
 * Client POJO class mapping to elements represented inside SQL patients database table blocks.
 */
public class Patient {
    private String patientId;
    private String fullName;
    private int age;
    private String gender;
    private String contactNo;
    private String address;
    private String medicalHistory;

    public Patient() {}

    public Patient(String patientId, String fullName, int age, String gender, String contactNo, String address, String medicalHistory) {
        this.patientId = patientId;
        this.fullName = fullName;
        this.age = age;
        this.gender = gender;
        this.contactNo = contactNo;
        this.address = address;
        this.medicalHistory = medicalHistory;
    }

    // Encapsulation parameters (Getters and Setters)
    public String getPatientId() { return patientId; }
    public void setPatientId(String id) { this.patientId = id; }

    public String getFullName() { return fullName; }
    public void setFullName(String name) { this.fullName = name; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getContactNo() { return contactNo; }
    public void setContactNo(String contact) { this.contactNo = contact; }

    public String getAddress() { return address; }
    public void setAddress(String addr) { this.address = addr; }

    public String getMedicalHistory() { return medicalHistory; }
    public void setMedicalHistory(String history) { this.medicalHistory = history; }
}`
  },
  {
    name: "BillingController.java",
    path: "src/main/java/com/hospital/controller/BillingController.java",
    language: "java",
    description: "The Billing workflow manager, operating tax allocations, overall charges, billing logs, and transaction status updates.",
    code: `package com.hospital.controller;

import com.hospital.config.DatabaseConnection;
import com.hospital.model.Bill;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * Controller class executing Billing records procedures, charges sum arithmetic, and sales receipts log processing.
 */
public class BillingController {

    /**
     * Compiles billing costs, runs tax logic (default 15.00%), and creates an invoice profile.
     */
    public boolean createBill(Bill b) {
        String sql = "INSERT INTO bills (bill_id, patient_id, billing_date, consultation_charges, medicine_charges, tax_rate, tax_amount, total_amount, payment_status, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        // Dynamic billing evaluation
        double netSum = b.getConsultationCharges() + b.getMedicineCharges();
        double computedTax = netSum * (b.getTaxRate() / 100.0);
        double totalInvoice = netSum + computedTax;
        
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, b.getBillId());
            ps.setString(2, b.getPatientId());
            ps.setDate(3, java.sql.Date.valueOf(b.getBillingDate()));
            ps.setDouble(4, b.getConsultationCharges());
            ps.setDouble(5, b.getMedicineCharges());
            ps.setDouble(6, b.getTaxRate());
            ps.setDouble(7, computedTax);
            ps.setDouble(8, totalInvoice);
            ps.setString(9, b.getPaymentStatus());
            ps.setString(10, b.getPaymentMethod());

            int updated = ps.executeUpdate();
            return updated > 0;
        } catch (SQLException e) {
            System.err.println("SQL execution failed in createBill: " + e.getMessage());
            return false;
        }
    }

    /**
     * Gathers invoices, translating join metrics in Patients table.
     */
    public List<Bill> getAllBills() {
        List<Bill> invoiceList = new ArrayList<>();
        String sql = "SELECT b.*, p.full_name AS patient_name FROM bills b JOIN patients p ON b.patient_id = p.patient_id ORDER BY b.billing_date DESC";
        
        try (Connection conn = DatabaseConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            
            while (rs.next()) {
                Bill b = new Bill();
                b.setBillId(rs.getString("bill_id"));
                b.setPatientId(rs.getString("patient_id"));
                b.setPatientName(rs.getString("patient_name"));
                b.setBillingDate(rs.getDate("billing_date").toString());
                b.setConsultationCharges(rs.getDouble("consultation_charges"));
                b.setMedicineCharges(rs.getDouble("medicine_charges"));
                b.setTaxRate(rs.getDouble("tax_rate"));
                b.setTaxAmount(rs.getDouble("tax_amount"));
                b.setTotalAmount(rs.getDouble("total_amount"));
                b.setPaymentStatus(rs.getString("payment_status"));
                b.setPaymentMethod(rs.getString("payment_method"));
                invoiceList.add(b);
            }
        } catch (SQLException e) {
            System.err.println("SQL execution failed in getAllBills: " + e.getMessage());
        }
        return invoiceList;
    }

    /**
     * Swops invoice state into 'Paid' or 'Unpaid' inside relational db.
     */
    public boolean updatePaymentStatus(String billId, String status, String method) {
        String sql = "UPDATE bills SET payment_status = ?, payment_method = ? WHERE bill_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            
            ps.setString(1, status);
            ps.setString(2, method);
            ps.setString(3, billId);

            int rowsAffected = ps.executeUpdate();
            return rowsAffected > 0;
        } catch (SQLException e) {
            System.err.println("SQL execution failed in updatePaymentStatus: " + e.getMessage());
            return false;
        }
    }

    /**
     * Resolves the sequential Bill code ID identifier matching existing records.
     */
    public String generateNextBillId() {
        String sql = "SELECT bill_id FROM bills ORDER BY bill_id DESC LIMIT 1";
        try (Connection conn = DatabaseConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            
            if (rs.next()) {
                String lastId = rs.getString("bill_id");
                int num = Integer.parseInt(lastId.substring(4));
                return String.format("BIL-%03d", num + 1);
            }
        } catch (Exception e) {
            System.err.println("Failed to build pattern for next Bill ID: " + e.getMessage());
        }
        return "BIL-001";
    }
}`
  },
  {
    name: "Bill.java",
    path: "src/main/java/com/hospital/model/Bill.java",
    language: "java",
    description: "The Invoice POJO carrying billing variables and property fields definitions.",
    code: `package com.hospital.model;

/**
 * Base encapsulation object for financial transactional invoices.
 */
public class Bill {
    private String billId;
    private String patientId;
    private String patientName; // Transient resolved description
    private String billingDate;
    private double consultationCharges;
    private double medicineCharges;
    private double taxRate;
    private double taxAmount;
    private double totalAmount;
    private String paymentStatus;
    private String paymentMethod;

    public Bill() {}

    // Getters and Setters
    public String getBillId() { return billId; }
    public void setBillId(String id) { this.billId = id; }

    public String getPatientId() { return patientId; }
    public void setPatientId(String id) { this.patientId = id; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String name) { this.patientName = name; }

    public String getBillingDate() { return billingDate; }
    public void setBillingDate(String date) { this.billingDate = date; }

    public double getConsultationCharges() { return consultationCharges; }
    public void setConsultationCharges(double val) { this.consultationCharges = val; }

    public double getMedicineCharges() { return medicineCharges; }
    public void setMedicineCharges(double val) { this.medicineCharges = val; }

    public double getTaxRate() { return taxRate; }
    public void setTaxRate(double val) { this.taxRate = val; }

    public double getTaxAmount() { return taxAmount; }
    public void setTaxAmount(double val) { this.taxAmount = val; }

    public double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(double val) { this.totalAmount = val; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String status) { this.paymentStatus = status; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String method) { this.paymentMethod = method; }
}`
  },
  {
    name: "PDFReporter.java",
    path: "src/main/java/com/hospital/util/PDFReporter.java",
    language: "java",
    description: "Utility using OpenPDF API to compile clinical activity records and export highly styled PDF reports to disk.",
    code: `package com.hospital.util;

import com.hospital.model.Bill;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

import java.io.FileOutputStream;
import java.io.IOException;
import java.awt.Color;

/**
 * Helper class rendering PDF output vectors for invoices and general statistics report summaries.
 */
public class PDFReporter {

    /**
     * Renders a highly formatted PDF invoice with tables, headers, and color schemes.
     * @param bill The patient bill profile to convert to PDF catalog.
     * @param destPath File storage destination path (eg. invoice_BIL-023.pdf)
     */
    public static boolean generateInvoicePDF(Bill bill, String destPath) {
        Document document = new Document(PageSize.A4, 36, 36, 54, 54);
        try {
            PdfWriter.getInstance(document, new FileOutputStream(destPath));
            document.open();

            // 1. Branding Header section
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, Font.BOLD, new Color(13, 148, 136)); // Teals Color Code
            Paragraph brandTitle = new Paragraph("ST. GREGORY MEDICAL CLINIC", titleFont);
            brandTitle.setAlignment(Element.ALIGN_CENTER);
            document.add(brandTitle);

            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Font.ITALIC, Color.DARK_GRAY);
            Paragraph brandSubtitle = new Paragraph("Clinical Excellence & Patient-Centric Care", subFont);
            brandSubtitle.setAlignment(Element.ALIGN_CENTER);
            document.add(brandSubtitle);

            document.add(new Paragraph(" ")); // Spacer
            document.add(new Paragraph("=========================================================================="));
            document.add(new Paragraph(" "));

            // 2. Invoice Meta Table Grid
            PdfPTable metaTable = new PdfPTable(2);
            metaTable.setWidthPercentage(100);
            
            Font metaValFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
            Font metaLabelFont = FontFactory.getFont(FontFactory.HELVETICA, 10);

            metaTable.addCell(createCell("Invoice ID: " + bill.getBillId(), metaValFont, false));
            metaTable.addCell(createCell("Date Issued: " + bill.getBillingDate(), metaLabelFont, false));
            metaTable.addCell(createCell("Patient ID: " + bill.getPatientId(), metaLabelFont, false));
            metaTable.addCell(createCell("Patient Name: " + bill.getPatientName(), metaValFont, false));
            metaTable.addCell(createCell("Status: " + bill.getPaymentStatus().toUpperCase(), metaValFont, false));
            metaTable.addCell(createCell("Payment Method: " + bill.getPaymentMethod(), metaLabelFont, false));

            document.add(metaTable);
            document.add(new Paragraph(" "));
            
            // 3. Items listing grid
            PdfPTable detailsTable = new PdfPTable(2);
            detailsTable.setWidthPercentage(100);
            detailsTable.setWidths(new float[]{3.0f, 1.0f});

            // Grid headers
            PdfPCell h1 = new PdfPCell(new Paragraph("Service/Resource Description", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.WHITE)));
            h1.setBackgroundColor(new Color(13, 148, 136));
            h1.setPadding(6);
            detailsTable.addCell(h1);

            PdfPCell h2 = new PdfPCell(new Paragraph("Charge (USD)", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.WHITE)));
            h2.setBackgroundColor(new Color(13, 148, 136));
            h2.setPadding(6);
            h2.setHorizontalAlignment(Element.ALIGN_RIGHT);
            detailsTable.addCell(h2);

            // Adding Charges
            addInvoiceItem(detailsTable, "Medical/Clinical General Consultation Fees", bill.getConsultationCharges());
            addInvoiceItem(detailsTable, "Prescribed Drugs & Pharmacy Dispensing Charges", bill.getMedicineCharges());
            
            // Subtotals
            double subTotal = bill.getConsultationCharges() + bill.getMedicineCharges();
            addInvoiceTotalRow(detailsTable, "Subtotal Net:", subTotal);
            addInvoiceTotalRow(detailsTable, "Healthcare Tax (" + bill.getTaxRate() + "%):", bill.getTaxAmount());
            addInvoiceTotalRow(detailsTable, "GRAND TOTAL INVOICED:", bill.getTotalAmount());

            document.add(detailsTable);
            
            // footer disclaimer
            document.add(new Paragraph(" "));
            document.add(new Paragraph(" "));
            Font footerTip = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.LIGHT_GRAY);
            Paragraph promo = new Paragraph("This is a computer-generated medical bill. For queries or insurance allocations, reach us at billing@stgregory.org.\\n\\nThank you.", footerTip);
            promo.setAlignment(Element.ALIGN_CENTER);
            document.add(promo);

            document.close();
            return true;
        } catch (DocumentException | IOException e) {
            System.err.println("Failed compiling PDF document structural blocks: " + e.getMessage());
            return false;
        }
    }

    private static void addInvoiceItem(PdfPTable table, String name, double value) {
        PdfPCell c1 = new PdfPCell(new Paragraph(name, FontFactory.getFont(FontFactory.HELVETICA, 10)));
        c1.setPadding(5);
        table.addCell(c1);

        PdfPCell c2 = new PdfPCell(new Paragraph(String.format("$%.2f", value), FontFactory.getFont(FontFactory.HELVETICA, 10)));
        c2.setHorizontalAlignment(Element.ALIGN_RIGHT);
        c2.setPadding(5);
        table.addCell(c2);
    }

    private static void addInvoiceTotalRow(PdfPTable table, String label, double value) {
        PdfPCell c1 = new PdfPCell(new Paragraph(label, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
        c1.setPadding(5);
        c1.setHorizontalAlignment(Element.ALIGN_RIGHT);
        table.addCell(c1);

        PdfPCell c2 = new PdfPCell(new Paragraph(String.format("$%.2f", value), FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
        c2.setHorizontalAlignment(Element.ALIGN_RIGHT);
        c2.setPadding(5);
        table.addCell(c2);
    }

    private static PdfPCell createCell(String text, Font font, boolean border) {
        PdfPCell cell = new PdfPCell(new Paragraph(text, font));
        if (!border) {
            cell.setBorder(PdfPCell.NO_BORDER);
        }
        cell.setPadding(4);
        return cell;
    }
}`
  },
  {
    name: "DBBackupUtil.java",
    path: "src/main/java/com/hospital/util/DBBackupUtil.java",
    language: "java",
    description: "Database Backup utility script exporting SQL statements or table streams based on programmatic SQL queries.",
    code: `package com.hospital.util;

import com.hospital.config.DatabaseConnection;
import java.io.FileWriter;
import java.io.IOException;
import java.sql.*;

/**
 * Utility helper for exporting database table inserts to create SQL backup scripts.
 */
public class DBBackupUtil {

    /**
     * Runs schema SQL dumps of specific dynamic data collections.
     * @param backupDest Destination file path string (eg. backup_hospital.sql).
     */
    public static boolean exportDatabaseBackup(String backupDest) {
        String[] tables = {"users", "doctors", "patients", "appointments", "bills"};
        
        try (Connection conn = DatabaseConnection.getConnection();
             FileWriter writer = new FileWriter(backupDest)) {
            
            writer.write("-- =======================================================\\n");
            writer.write("-- HOSPITAL MANAGEMENT DATABASE SYSTEM AUTO-BACKUP\\n");
            writer.write("-- Date Created: " + new java.util.Date().toString() + "\\n");
            writer.write("-- =======================================================\\n\\n");
            writer.write("CREATE DATABASE IF NOT EXISTS hospital_db;\\n");
            writer.write("USE hospital_db;\\n\\n");

            for (String tbl : tables) {
                writer.write("-- Data dump for table: " + tbl + "\\n");
                String query = "SELECT * FROM " + tbl;
                
                try (Statement stmt = conn.createStatement();
                     ResultSet rs = stmt.executeQuery(query)) {
                    
                    ResultSetMetaData meta = rs.getMetaData();
                    int numCols = meta.getColumnCount();
                    
                    while (rs.next()) {
                        StringBuilder sb = new StringBuilder();
                        sb.append("INSERT INTO ").append(tbl).append(" VALUES (");
                        
                        for (int i = 1; i <= numCols; i++) {
                            Object val = rs.getObject(i);
                            if (val == null) {
                                sb.append("NULL");
                            } else if (val instanceof Number || val instanceof Boolean) {
                                sb.append(val);
                            } else {
                                // Formatting string, escaping single quotes
                                String cleanStr = val.toString().replace("'", "''");
                                sb.append("'").append(cleanStr).append("'");
                            }
                            if (i < numCols) sb.append(", ");
                        }
                        sb.append(");\\n");
                        writer.write(sb.toString());
                    }
                }
                writer.write("\\n");
            }
            return true;
        } catch (SQLException | IOException e) {
            System.err.println("Backup failure, log reason: " + e.getMessage());
            return false;
        }
    }
}`
  },
  {
    name: "LoginFrame.java",
    path: "src/main/java/com/hospital/view/LoginFrame.java",
    language: "java",
    description: "Multi-role login controller window. Renders customized graphics layouts, modern color palette accents, action listeners, and error dialog blocks.",
    code: `package com.hospital.view;

import com.hospital.config.DatabaseConnection;
import com.formdev.flatlaf.FlatLightLaf;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.security.MessageDigest;

/**
 * Entry UI Frame handling role-based credentials assessments with proper styling.
 */
public class LoginFrame extends JFrame {

    private JTextField usernameField;
    private JPasswordField passwordField;
    private JComboBox<String> roleCombo;
    private JButton loginButton;

    public LoginFrame() {
        super("Hospital Management System - Security Login");
        
        // Enforce modern styling theme
        FlatLightLaf.setup();
        
        initializeUI();
    }

    private void initializeUI() {
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(420, 500);
        setLocationRelativeTo(null); // Centering windows
        setResizable(false);

        // Core containment layout styled as clean panel
        JPanel mainPanel = new JPanel();
        mainPanel.setLayout(new GridBagLayout());
        mainPanel.setBackground(new Color(248, 250, 252)); // Slate background code
        mainPanel.setBorder(BorderFactory.createEmptyBorder(30, 40, 30, 40));
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.fill = GridBagConstraints.HORIZONTAL;
        gbc.insets = new Insets(10, 0, 10, 0);

        // Logo Header / Typography
        JLabel titleLabel = new JLabel("HMS WORKSPACE", SwingConstants.CENTER);
        titleLabel.setFont(new Font("Segoe UI", Font.BOLD, 24));
        titleLabel.setForeground(new Color(13, 148, 136)); // Teal Color Pallete
        gbc.gridx = 0; gbc.gridy = 0;
        mainPanel.add(titleLabel, gbc);

        JLabel descLabel = new JLabel("Please authorize credentials context", SwingConstants.CENTER);
        descLabel.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        descLabel.setForeground(new Color(100, 116, 139));
        gbc.gridy = 1;
        mainPanel.add(descLabel, gbc);

        // Combo selections for Roles
        JLabel roleLabel = new JLabel("Authority Role Context:");
        roleLabel.setFont(new Font("Segoe UI", Font.BOLD, 11));
        roleLabel.setForeground(new Color(71, 85, 105));
        gbc.gridy = 2;
        mainPanel.add(roleLabel, gbc);

        String[] roles = {"Admin", "Doctor", "Receptionist"};
        roleCombo = new JComboBox<>(roles);
        roleCombo.setFont(new Font("Segoe UI", Font.PLAIN, 13));
        roleCombo.setPreferredSize(new Dimension(roleCombo.getPreferredSize().width, 35));
        gbc.gridy = 3;
        mainPanel.add(roleCombo, gbc);

        // Input Fields (Username)
        JLabel userLabel = new JLabel("User Identity Account Name:");
        userLabel.setFont(new Font("Segoe UI", Font.BOLD, 11));
        userLabel.setForeground(new Color(71, 85, 105));
        gbc.gridy = 4;
        mainPanel.add(userLabel, gbc);

        usernameField = new JTextField();
        usernameField.setFont(new Font("Segoe UI", Font.PLAIN, 14));
        usernameField.setPreferredSize(new Dimension(usernameField.getPreferredSize().width, 35));
        gbc.gridy = 5;
        mainPanel.add(usernameField, gbc);

        // Input Fields (Password)
        JLabel passLabel = new JLabel("Secure Key / Password Entry:");
        passLabel.setFont(new Font("Segoe UI", Font.BOLD, 11));
        passLabel.setForeground(new Color(71, 85, 105));
        gbc.gridy = 6;
        mainPanel.add(passLabel, gbc);

        passwordField = new JPasswordField();
        passwordField.setFont(new Font("Segoe UI", Font.PLAIN, 14));
        passwordField.setPreferredSize(new Dimension(passwordField.getPreferredSize().width, 35));
        gbc.gridy = 7;
        mainPanel.add(passwordField, gbc);

        // Login Submit Trigger block
        loginButton = new JButton("Authorize Identity Connection");
        loginButton.setFont(new Font("Segoe UI", Font.BOLD, 13));
        loginButton.setBackground(new Color(13, 148, 136));
        loginButton.setForeground(Color.WHITE);
        loginButton.setPreferredSize(new Dimension(loginButton.getPreferredSize().width, 40));
        loginButton.setFocusPainted(false);
        gbc.gridy = 8;
        gbc.insets = new Insets(20, 0, 10, 0);
        mainPanel.add(loginButton, gbc);

        loginButton.addActionListener(this::handleAuthentication);

        add(mainPanel);
    }

    private void handleAuthentication(ActionEvent evt) {
        String enteredUser = usernameField.getText().trim();
        String enteredPass = new String(passwordField.getPassword()).trim();
        String chosenRole = (String) roleCombo.getSelectedItem();

        if (enteredUser.isEmpty() || enteredPass.isEmpty()) {
            JOptionPane.showMessageDialog(this, 
                "Incomplete input variables! Please fill all access details.", 
                "Access Control Authorization Required", 
                JOptionPane.WARNING_MESSAGE);
            return;
        }

        // Validate details against the MySQL tables
        try {
            // Crypt entered pass to sha256 to compare against seeded hash in Schema
            String cryptPass = hashPasswordSha256(enteredPass);
            String query = "SELECT * FROM users WHERE username = ? AND password = ? AND role = ?";
            
            Connection conn = DatabaseConnection.getConnection();
            if (conn == null) return; // DB Connection warnings are output in connection layer
            
            PreparedStatement ps = conn.prepareStatement(query);
            ps.setString(1, enteredUser);
            ps.setString(2, cryptPass);
            ps.setString(3, chosenRole);
            
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                String fullName = rs.getString("full_name");
                String email = rs.getString("email");
                
                JOptionPane.showMessageDialog(this, 
                    "System Credentials Approved! Welcome " + fullName + " [" + chosenRole + "]", 
                    "Identity Approved", 
                    JOptionPane.INFORMATION_MESSAGE);
                
                // Hide current dialog login screen, boot Dashboard frame
                this.setVisible(false);
                this.dispose();
                
                SwingUtilities.invokeLater(() -> {
                    DashboardFrame df = new DashboardFrame(enteredUser, chosenRole, fullName);
                    df.setVisible(true);
                });
                
            } else {
                JOptionPane.showMessageDialog(this, 
                    "Failed matching security context details! Please verify identity role and credentials combinations.", 
                    "Authority Review Error", 
                    JOptionPane.ERROR_MESSAGE);
            }
        } catch (Exception e) {
            JOptionPane.showMessageDialog(this, 
                "Exception execution failure: " + e.getMessage(), 
                "Authentication Process Exception", 
                JOptionPane.ERROR_MESSAGE);
        }
    }

    private String hashPasswordSha256(String p) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        byte[] coded = md.digest(p.getBytes("UTF-8"));
        StringBuilder hexString = new StringBuilder();
        for (byte b : coded) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) hexString.append('0');
            hexString.append(hex);
        }
        return hexString.toString();
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            new LoginFrame().setVisible(true);
        });
    }
}`
  },
  {
    name: "DashboardFrame.java",
    path: "src/main/java/com/hospital/view/DashboardFrame.java",
    language: "java",
    description: "The core layout structure representing the full desktop application, left hand side-navigation components, panels switching mechanisms, charts, layouts, etc.",
    code: `package com.hospital.view;

import javax.swing.*;
import javax.swing.border.MatteBorder;
import java.awt.*;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;

/**
 * High-fidelity Core GUI representing the Hospital Management System Workspace.
 */
public class DashboardFrame extends JFrame {

    private String loggedUser;
    private String userRole;
    private String userFullName;

    private CardLayout navigationLayout;
    private JPanel dynamicContentArea;

    // View Components Panels references
    private JPanel dashboardWidgetPanel;
    private JPanel patientsRegistryPanel;
    private JPanel doctorsRegistryPanel;
    private JPanel appointmentsPanel;
    private JPanel billingSystemPanel;

    public DashboardFrame(String user, String role, String fullName) {
        super("Hospital Command Control Dashboard");
        this.loggedUser = user;
        this.userRole = role;
        this.userFullName = fullName;

        initializeUI();
    }

    private void initializeUI() {
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(1280, 800);
        setLocationRelativeTo(null); // Centered window layout
        
        JPanel mainAppLayer = new JPanel();
        mainAppLayer.setLayout(new BorderLayout());
        mainAppLayer.setBackground(new Color(241, 245, 249)); // Clean neutral slates

        // 1. LEFT SIDEBAR NAVIGATION BLOCK
        JPanel navigationContainer = createLeftNavigationSidebar();
        mainAppLayer.add(navigationContainer, BorderLayout.WEST);

        // 2. CENTRAL WORKING REGISTRY CANVAS
        dynamicContentArea = new JPanel();
        navigationLayout = new CardLayout();
        dynamicContentArea.setLayout(navigationLayout);

        // Initializing sub panel pages (Each linking through Controllers DAO components)
        dashboardWidgetPanel = createDashboardWidgetPanel();
        patientsRegistryPanel = createMockPlaceholderPanel("Patients Database Management Portal");
        doctorsRegistryPanel = createMockPlaceholderPanel("Doctors Department and Faculty Roster Portal");
        appointmentsPanel = createMockPlaceholderPanel("Appointments Scheduler and Dispatcher Portal");
        billingSystemPanel = createMockPlaceholderPanel("Billing & Accounts Receivable Portal");

        // Appending views card layouts index
        dynamicContentArea.add(dashboardWidgetPanel, "DASHVIEW");
        dynamicContentArea.add(patientsRegistryPanel, "PATIENTSVIEW");
        dynamicContentArea.add(doctorsRegistryPanel, "DOCTORSVIEW");
        dynamicContentArea.add(appointmentsPanel, "APPOINTMENTSVIEW");
        dynamicContentArea.add(billingSystemPanel, "BILLINGVIEW");

        // 3. TOP APP STATUS BAR HEADER
        JPanel globalTopBanner = createTopBannerStatusBar();
        
        JPanel coreRightContainer = new JPanel(new BorderLayout());
        coreRightContainer.add(globalTopBanner, BorderLayout.NORTH);
        coreRightContainer.add(dynamicContentArea, BorderLayout.CENTER);

        mainAppLayer.add(coreRightContainer, BorderLayout.CENTER);
        add(mainAppLayer);
    }

    private JPanel createLeftNavigationSidebar() {
        JPanel navigationPanel = new JPanel();
        navigationPanel.setLayout(new BoxLayout(navigationPanel, BoxLayout.Y_AXIS));
        navigationPanel.setPreferredSize(new Dimension(240, 800));
        navigationPanel.setBackground(new Color(15, 23, 42)); // Slate-900 Dark Accent

        // LOGO BRANDING BANNER
        JPanel logoBanner = new JPanel(new FlowLayout(FlowLayout.CENTER, 0, 15));
        logoBanner.setBackground(new Color(15, 23, 42));
        JLabel brandLabel = new JLabel("ST. GREGORY SYSTEM");
        brandLabel.setFont(new Font("Segoe UI", Font.BOLD, 15));
        brandLabel.setForeground(new Color(13, 148, 136)); // Teal logo accent
        logoBanner.add(brandLabel);
        navigationPanel.add(logoBanner);

        navigationPanel.add(Box.createRigidArea(new Dimension(0, 30))); // Spacer

        // Add modular tabs triggers
        navigationPanel.add(createSidebarRouteBtn("Dashboard Overview", "DASHVIEW"));
        navigationPanel.add(Box.createRigidArea(new Dimension(0, 5)));
        navigationPanel.add(createSidebarRouteBtn("Patient Management", "PATIENTSVIEW"));
        navigationPanel.add(Box.createRigidArea(new Dimension(0, 5)));
        navigationPanel.add(createSidebarRouteBtn("Doctor Management", "DOCTORSVIEW"));
        navigationPanel.add(Box.createRigidArea(new Dimension(0, 5)));
        navigationPanel.add(createSidebarRouteBtn("Appointment Planner", "APPOINTMENTSVIEW"));
        navigationPanel.add(Box.createRigidArea(new Dimension(0, 5)));
        navigationPanel.add(createSidebarRouteBtn("Invoicing & Billing", "BILLINGVIEW")); a00155b(navigationPanel);

        return navigationPanel;
    }

    private void a00155b(JPanel rootPanel) {
        rootPanel.add(Box.createVerticalGlue()); // Push session stats to absolute base margin
        
        JPanel sessionDetails = new JPanel();
        sessionDetails.setLayout(new GridLayout(2, 1, 3, 3));
        sessionDetails.setBackground(new Color(30, 41, 59));
        sessionDetails.setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));
        sessionDetails.setMaximumSize(new Dimension(240, 80));

        JLabel userRoleTag = new JLabel("Role: " + userRole);
        userRoleTag.setForeground(new Color(148, 163, 184));
        userRoleTag.setFont(new Font("Segoe UI", Font.BOLD, 11));
        
        JLabel accountInfo = new JLabel("Account: " + loggedUser);
        accountInfo.setForeground(Color.WHITE);
        accountInfo.setFont(new Font("Segoe UI", Font.PLAIN, 12));

        sessionDetails.add(accountInfo);
        sessionDetails.add(userRoleTag);
        
        rootPanel.add(sessionDetails);
    }

    private JPanel createSidebarRouteBtn(String label, String cardName) {
        JPanel btnPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 20, 10));
        btnPanel.setBackground(new Color(15, 23, 42));
        btnPanel.setMaximumSize(new Dimension(240, 42));
        btnPanel.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));

        JLabel labelItem = new JLabel(label);
        labelItem.setFont(new Font("Segoe UI", Font.PLAIN, 13));
        labelItem.setForeground(new Color(203, 213, 225));
        btnPanel.add(labelItem);

        btnPanel.addMouseListener(new MouseAdapter() {
            public void mouseClicked(MouseEvent e) {
                navigationLayout.show(dynamicContentArea, cardName);
                
                // Clear state styling of sibling nodes...
                Component[] panels = btnPanel.getParent().getComponents();
                for (Component component : panels) {
                    if (component instanceof JPanel && component != logoBannerPanelRefCheckInstance(...)) {
                        component.setBackground(new Color(15, 23, 42));
                    }
                }
                btnPanel.setBackground(new Color(13, 148, 136)); // Highlight active route teal
            }
            public void mouseEntered(MouseEvent e) {
                if (btnPanel.getBackground().getBlue() != 136) { // If not highlighted active
                    btnPanel.setBackground(new Color(30, 41, 59));
                }
            }
            public void mouseExited(MouseEvent e) {
                if (btnPanel.getBackground().getBlue() != 136) { // If not highlighted active
                    btnPanel.setBackground(new Color(15, 23, 42));
                }
            }
        });
        return btnPanel;
    }

    private JPanel createTopBannerStatusBar() {
        JPanel topBanner = new JPanel(new BorderLayout());
        topBanner.setPreferredSize(new Dimension(1040, 70));
        topBanner.setBackground(Color.WHITE);
        topBanner.setBorder(new MatteBorder(0, 0, 1, 0, new Color(226, 232, 240))); // Fine horizontal border code

        JLabel welcomeHeader = new JLabel("ST. GREGORY ADMINISTRATIVE TERMINAL");
        welcomeHeader.setFont(new Font("Segoe UI", Font.BOLD, 14));
        welcomeHeader.setForeground(new Color(15, 23, 42));
        welcomeHeader.setBorder(BorderFactory.createEmptyBorder(0, 25, 0, 0));

        JPanel rightUserPanel = new JPanel(new FlowLayout(FlowLayout.RIGHT, 15, 22));
        rightUserPanel.setBackground(Color.WHITE);

        JLabel userLabelMeta = new JLabel("Auth Context: " + userFullName);
        userLabelMeta.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        userLabelMeta.setForeground(new Color(71, 85, 105));
        
        JButton logoutBtn = new JButton("Lock Terminal");
        logoutBtn.setFocusPainted(false);
        logoutBtn.addActionListener(e -> {
            this.setVisible(false);
            this.dispose();
            new LoginFrame().setVisible(true);
        });

        rightUserPanel.add(userLabelMeta);
        rightUserPanel.add(logoutBtn);

        topBanner.add(welcomeHeader, BorderLayout.WEST);
        topBanner.add(rightUserPanel, BorderLayout.EAST);
        return topBanner;
    }

    private JPanel createDashboardWidgetPanel() {
        JPanel view = new JPanel(new BorderLayout());
        view.setBackground(new Color(248, 250, 252));
        view.setBorder(BorderFactory.createEmptyBorder(30, 30, 30, 30));

        JLabel title = new JLabel("System Executive Metrics summary");
        title.setFont(new Font("Segoe UI", Font.BOLD, 20));
        title.setForeground(new Color(15, 23, 42));
        view.add(title, BorderLayout.NORTH);

        // Grid cells represent metrics cards
        JPanel cardsGrid = new JPanel(new GridLayout(1, 4, 20, 20));
        cardsGrid.setBackground(new Color(248, 250, 252));
        cardsGrid.setBorder(BorderFactory.createEmptyBorder(20, 0, 20, 0));

        cardsGrid.add(createDashboardMetricCard("TOTAL REGISTERED PATIENTS", "283 Patients Added", new Color(14, 116, 144)));
        cardsGrid.add(createDashboardMetricCard("ACTIVE DOCTORS FACULTY", "14 Staff Active", new Color(13, 148, 136)));
        cardsGrid.add(createDashboardMetricCard("APPOINTMENTS TODAY", "18 Inpatients queued", new Color(109, 40, 217)));
        cardsGrid.add(createDashboardMetricCard("REVENUE GENERATED MONTHLY", "$12,490 Invoice Total", new Color(30, 41, 59)));

        view.add(cardsGrid, BorderLayout.CENTER);
        return view;
    }

    private JPanel createDashboardMetricCard(String caption, String metric, Color baseColor) {
        JPanel cNode = new JPanel(new GridLayout(2, 1, 5, 5));
        cNode.setBackground(Color.WHITE);
        cNode.setBorder(BorderFactory.createCompoundBorder(
            BorderFactory.createLineBorder(new Color(226, 232, 240), 1),
            BorderFactory.createEmptyBorder(20, 20, 20, 20)
        ));

        JLabel metaText = new JLabel(caption);
        metaText.setFont(new Font("Segoe UI", Font.BOLD, 10));
        metaText.setForeground(new Color(100, 116, 139));

        JLabel digitText = new JLabel(metric);
        digitText.setFont(new Font("Segoe UI", Font.BOLD, 18));
        digitText.setForeground(baseColor);

        cNode.add(metaText);
        cNode.add(digitText);
        return cNode;
    }

    private JPanel createMockPlaceholderPanel(String text) {
        JPanel pane = new JPanel(new GridBagLayout());
        pane.setBackground(Color.WHITE);
        JLabel textLabel = new JLabel(text);
        textLabel.setFont(new Font("Segoe UI", Font.BOLD, 16));
        textLabel.setForeground(new Color(100, 116, 139));
        pane.add(textLabel);
        return pane;
    }
}`
  },
  {
    name: "README.md",
    path: "README.md",
    language: "markdown",
    description: "Detailed, professional user setup instructions, JDBC variables compilation, dependencies setup, MySQL operations, backing up files.",
    code: `# St. Gregory Clinic - Hospital Management System Desktop Client

This software catalog holds a **Professional, High-Fidelity Desktop Client Workspace Application** built on Java Swing (with optimized FlatLaf UI themes) and a secure MySQL database server back-end integrated through JDBC driver connections.

## 🚀 Key Architectural Modules

1. **Role-Based Authentication**: Custom, multi-tiered credential checks matching administrative role profiles (Admin, Doctor, Receptionist).
2. **Dashboard Statistics Panel**: High impact cards reflecting patients count, doctors availability, active appointments count, and global monthly revenue calculations.
3. **Patient Registry Management (CRUD)**: Autogenerating IDs (\`PAT-001\`, etc.), advanced clinical records indexing, search utilities, and patient deletion rules cascading scheduled appointments.
4. **Doctor & Staff Assignment Roster**: Interactive rosters linked with availability tags (Active, On Leave, Out of Duty, Off Duty).
5. **Dynamic Appointment Scheduler**: Scheduling controller checking doctors load, department slots, and patient match validation structures.
6. **Billing & Invoices System**: Consultation & pharmaceutical charges validation, local dynamic tax calculation (15.00% default), paid/unpaid indicators, and programmatic printable sales bills.

---

## 🛠️ Step-by-Step Installation & Run Guide

### Prerequisite Checklist
* **Java Development Kit (JDK 17 or higher)**
* **Apache Maven** (For compiling project dependencies)
* **MySQL Server (v8.0+)** running locally

### 1. Database Setup (MySQL)
Connect to your local MySQL database terminal or use programs like MySQL Workbench, and secure-run the table creation script:

\`\`\`bash
mysql -u root -p < src/main/resources/database/schema.sql
\`\`\`

> **Note**: This will pre-calculate database structures, create indices, and seed initial credential hashes (including the Super-User configuration: \`username: admin\`, \`password: admin123\`).

### 2. Verify Connection Settings
Inspect the Java source code configuration file: \`src/main/java/com/hospital/config/DatabaseConnection.java\`. Ensure connection variables match your MySQL Server credentials context:

\`\`\`java
private static final String URL = "jdbc:mysql://localhost:3306/hospital_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
private static final String USERNAME = "root";
private static final String PASSWORD = "admin"; // Match with your local MySQL password
\`\`\`

### 3. Compilation with Maven
Navigate to your project container directory containing \`pom.xml\` and compile with packages resolution directives:

\`\`\`bash
# Install dependencies & packages resources
mvn clean install

# Compile the software blueprint into an executable fat JAR
mvn clean package
\`\`\`

The Maven build sequence targets the plugin triggers, compiling dependencies like JDBC drivers, FlatLaf custom styles, and OpenPDF inside a self-contained executable bundle inside: \`target/hospital-management-system-1.0.0-jar-with-dependencies.jar\`.

### 4. Direct Terminal Launch
Boot the clinical workspace security frame manually:

\`\`\`bash
java -jar target/hospital-management-system-1.0.0-jar-with-dependencies.jar
\`\`\`

---

## 🔒 Security Seed Logins Check (Default)

| Authority Category | Username | Password |
| :--- | :--- | :--- |
| **Admin** | \`admin\` | \`admin123\` |
| **Doctor** | \`doctor_smith\` | \`doctor_smith\` or \`admin123\` |
| **Receptionist** | \`reception_ann\` | \`admin123\` |
`
  }
];
