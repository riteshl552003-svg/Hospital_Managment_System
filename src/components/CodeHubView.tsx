/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Folder, FileCode, Check, Copy, Download, Terminal, Search, ChevronRight, ChevronDown, CheckCircle, Database } from "lucide-react";
import { javaSourceFiles, JAVA_PROJECT_STRUCTURE } from "../data/javaSourceCode";

export default function CodeHubView() {
  const [selectedFilePath, setSelectedFilePath] = useState("README.md");
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  // Folder tree toggle statuses
  const [treeToggles, setTreeToggles] = useState<Record<string, boolean>>({
    "hms-java-project": true,
    "src": true,
    "main": true,
    "java": true,
    "com": true,
    "hospital": true,
    "config": true,
    "model": true,
    "controller": true,
    "view": true,
    "resources": true,
    "database": true,
  });

  const toggleDirectory = (dir: string) => {
    setTreeToggles((prev) => ({ ...prev, [dir]: !prev[dir] }));
  };

  // Resolve selected file content
  const selectedFile = useMemo(() => {
    return javaSourceFiles.find((f) => f.path === selectedFilePath) || javaSourceFiles[0];
  }, [selectedFilePath]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Triggers blob downloads of active Java/SQL files
  const handleDownloadFile = () => {
    const blob = new Blob([selectedFile.code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = selectedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Searching index matching file names
  const filteredFiles = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return javaSourceFiles;
    return javaSourceFiles.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-blue-500 selection:text-white" id="developer-hub-panel">
      {/* Overview Intro banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 relative overflow-hidden" id="devhub-banner">
        <div className="space-y-1.5 relative z-10 text-left">
          <span className="text-[9px] font-extrabold text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-md px-2.5 py-1 tracking-widest font-mono uppercase">
            Developer Blueprint Portal
          </span>
          <h2 className="text-xl font-bold font-sans text-white">
            Java (Swing/JDBC) & MySQL Source Blueprints
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
            Inspect, test, and extract Java Swing MVC clinical workspaces connected directly with PreparedStatement queries and MySQL transactional structures. Use the files list and directory panel to copy individual configurations or download them to build your local project.
          </p>
        </div>
        <div className="flex gap-2.5 shrink-0 relative z-10 self-start md:self-center" id="java-actions-bar">
          <button
            onClick={() => {
              const sqlFile = javaSourceFiles.find((f) => f.name === "schema.sql");
              if (sqlFile) {
                const blob = new Blob([sqlFile.code], { type: "text/plain;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "schema.sql";
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }
            }}
            className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 font-bold px-4 py-2 rounded-lg text-xs hover:text-indigo-300 transition-all cursor-pointer flex items-center gap-1.5"
            id="download-mysql-scripts-btn"
          >
            <Database className="w-4 h-4" /> Download MySQL Script
          </button>
        </div>
      </div>

      {/* Main IDE Interface Splitter Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch" id="ide-canvas-grid">
        {/* Left Side Folder Directory tree view */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between max-h-[640px] overflow-y-auto overflow-x-hidden text-slate-300" id="ide-tree-panel">
          <div>
            <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block mb-4 font-mono">
              HMS Project File Explorer
            </span>

            {/* Simulated interactive folder directory tree */}
            <div className="space-y-1 text-xs select-none" id="ide-tree-navigator">
              {/* Project Node */}
              <div className="space-y-1 font-medium">
                <div
                  onClick={() => toggleDirectory("hms-java-project")}
                  className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer text-slate-200"
                >
                  {treeToggles["hms-java-project"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  <Folder className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="font-mono font-semibold">hms-java-project</span>
                </div>

                {treeToggles["hms-java-project"] && (
                  <div className="pl-4 space-y-1 border-l border-slate-800 mt-1 ml-3" id="tree-lvl-1">
                    {/* POM.xml file (root level file) */}
                    <div
                      onClick={() => setSelectedFilePath("pom.xml")}
                      className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono ${
                        selectedFilePath === "pom.xml" ? "bg-blue-500/10 text-blue-400 font-bold" : "hover:bg-slate-800/40 text-slate-400"
                      }`}
                    >
                      <FileCode className="w-3.5 h-3.5 shrink-0" />
                      <span>pom.xml</span>
                    </div>

                    {/* README file */}
                    <div
                      onClick={() => setSelectedFilePath("README.md")}
                      className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono ${
                        selectedFilePath === "README.md" ? "bg-blue-500/10 text-blue-400 font-bold" : "hover:bg-slate-800/40 text-slate-400"
                      }`}
                    >
                      <FileCode className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                      <span>README.md</span>
                    </div>

                    {/* SRC Directory tree */}
                    <div
                      onClick={() => toggleDirectory("src")}
                      className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer text-slate-350"
                    >
                      {treeToggles["src"] ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                      <Folder className="w-4 h-4 text-sky-400 shrink-0" />
                      <span className="font-mono">src</span>
                    </div>

                    {treeToggles["src"] && (
                      <div className="pl-4 border-l border-slate-800 space-y-1 ml-3" id="tree-lvl-2">
                        {/* main/java structure */}
                        <div
                          onClick={() => toggleDirectory("main")}
                          className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer"
                        >
                          {treeToggles["main"] ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                          <Folder className="w-4 h-4 text-amber-500/80 shrink-0" />
                          <span className="font-mono">main</span>
                        </div>

                        {treeToggles["main"] && (
                          <div className="pl-4 border-l border-slate-800 space-y-1 ml-3" id="tree-lvl-3">
                            {/* java fold */}
                            <div
                              onClick={() => toggleDirectory("java")}
                              className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer"
                            >
                              {treeToggles["java"] ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                              <Folder className="w-4 h-4 text-indigo-400 shrink-0" />
                              <span className="font-mono">java</span>
                            </div>

                            {treeToggles["java"] && (
                              <div className="pl-4 border-l border-slate-800 space-y-1 ml-3" id="tree-lvl-4">
                                {/* com/hospital group */}
                                <div
                                  onClick={() => toggleDirectory("com")}
                                  className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer"
                                >
                                  {treeToggles["com"] ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                                  <Folder className="w-4 h-4 text-teal-500 shrink-0" />
                                  <span className="font-mono">com.hospital</span>
                                </div>

                                {treeToggles["com"] && (
                                  <div className="pl-4 border-l border-slate-800 space-y-1 ml-3" id="tree-lvl-5">
                                    {/* Subpackages directories list */}
                                    {/* 1. config/DatabaseConnection.java */}
                                    <div
                                      onClick={() => toggleDirectory("config")}
                                      className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer"
                                    >
                                      {treeToggles["config"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                      <Folder className="w-4 h-4 text-teal-600 shrink-0" />
                                      <span className="font-mono">config</span>
                                    </div>
                                    {treeToggles["config"] && (
                                      <div className="pl-4 ml-1.5 space-y-1" id="config-files">
                                        <div
                                          onClick={() => setSelectedFilePath("src/main/java/com/hospital/config/DatabaseConnection.java")}
                                          className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                            selectedFilePath === "src/main/java/com/hospital/config/DatabaseConnection.java"
                                              ? "bg-blue-500/10 text-blue-400 font-bold"
                                              : "hover:bg-slate-800/40 text-slate-400"
                                          }`}
                                        >
                                          <FileCode className="w-3 h-3 text-blue-405 shrink-0" />
                                          <span>DatabaseConnection.java</span>
                                        </div>
                                      </div>
                                    )}

                                    {/* 2. model/ files */}
                                    <div
                                      onClick={() => toggleDirectory("model")}
                                      className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer"
                                    >
                                      {treeToggles["model"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                      <Folder className="w-4 h-4 text-teal-600 shrink-0" />
                                      <span className="font-mono">model</span>
                                    </div>
                                    {treeToggles["model"] && (
                                      <div className="pl-4 ml-1.5 space-y-1" id="model-files">
                                        <div
                                          onClick={() => setSelectedFilePath("src/main/java/com/hospital/model/Patient.java")}
                                          className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                            selectedFilePath === "src/main/java/com/hospital/model/Patient.java"
                                              ? "bg-blue-500/10 text-blue-400 font-bold"
                                              : "hover:bg-slate-800/40 text-slate-400"
                                          }`}
                                        >
                                          <FileCode className="w-3 h-3 text-blue-405 shrink-0" />
                                          <span>Patient.java</span>
                                        </div>
                                        <div
                                          onClick={() => setSelectedFilePath("src/main/java/com/hospital/model/Bill.java")}
                                          className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                            selectedFilePath === "src/main/java/com/hospital/model/Bill.java"
                                              ? "bg-blue-500/10 text-blue-400 font-bold"
                                              : "hover:bg-slate-800/40 text-slate-400"
                                          }`}
                                        >
                                          <FileCode className="w-3 h-3 text-blue-405 shrink-0" />
                                          <span>Bill.java</span>
                                        </div>
                                      </div>
                                    )}

                                    {/* 3. controller/ files */}
                                    <div
                                      onClick={() => toggleDirectory("controller")}
                                      className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer"
                                    >
                                      {treeToggles["controller"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                      <Folder className="w-4 h-4 text-teal-600 shrink-0" />
                                      <span className="font-mono">controller</span>
                                    </div>
                                    {treeToggles["controller"] && (
                                      <div className="pl-4 ml-1.5 space-y-1" id="controller-files">
                                        <div
                                          onClick={() => setSelectedFilePath("src/main/java/com/hospital/controller/PatientController.java")}
                                          className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                            selectedFilePath === "src/main/java/com/hospital/controller/PatientController.java"
                                              ? "bg-blue-500/10 text-blue-400 font-bold"
                                              : "hover:bg-slate-800/40 text-slate-400"
                                          }`}
                                        >
                                          <FileCode className="w-3 h-3 text-emerald-400 shrink-0" />
                                          <span>PatientController.java</span>
                                        </div>
                                        <div
                                          onClick={() => setSelectedFilePath("src/main/java/com/hospital/controller/BillingController.java")}
                                          className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                            selectedFilePath === "src/main/java/com/hospital/controller/BillingController.java"
                                              ? "bg-blue-500/10 text-blue-400 font-bold"
                                              : "hover:bg-slate-800/40 text-slate-400"
                                          }`}
                                        >
                                          <FileCode className="w-3 h-3 text-emerald-400 shrink-0" />
                                          <span>BillingController.java</span>
                                        </div>
                                      </div>
                                    )}

                                    {/* 4. util/ tools */}
                                    <div
                                      onClick={() => setSelectedFilePath("src/main/java/com/hospital/util/PDFReporter.java")}
                                      className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                        selectedFilePath === "src/main/java/com/hospital/util/PDFReporter.java"
                                          ? "bg-blue-500/10 text-blue-400 font-bold"
                                          : "hover:bg-slate-800/40 text-slate-400"
                                      }`}
                                    >
                                      <FileCode className="w-3.5 h-3.5 text-slate-500" />
                                      <span>PDFReporter.java</span>
                                    </div>
                                    <div
                                      onClick={() => setSelectedFilePath("src/main/java/com/hospital/util/DBBackupUtil.java")}
                                      className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                        selectedFilePath === "src/main/java/com/hospital/util/DBBackupUtil.java"
                                          ? "bg-blue-500/10 text-blue-400 font-bold"
                                          : "hover:bg-slate-800/40 text-slate-400"
                                      }`}
                                    >
                                      <FileCode className="w-3.5 h-3.5 text-slate-500" />
                                      <span>DBBackupUtil.java</span>
                                    </div>

                                    {/* 5. view/ GUI elements */}
                                    <div
                                      onClick={() => toggleDirectory("view")}
                                      className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer"
                                    >
                                      {treeToggles["view"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                      <Folder className="w-4 h-4 text-teal-600 shrink-0" />
                                      <span className="font-mono">view</span>
                                    </div>
                                    {treeToggles["view"] && (
                                      <div className="pl-4 ml-1.5 space-y-1" id="view-files">
                                        <div
                                          onClick={() => setSelectedFilePath("src/main/java/com/hospital/view/LoginFrame.java")}
                                          className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                            selectedFilePath === "src/main/java/com/hospital/view/LoginFrame.java"
                                              ? "bg-blue-500/10 text-blue-400 font-bold"
                                              : "hover:bg-slate-800/40 text-slate-400"
                                          }`}
                                        >
                                          <FileCode className="w-3 h-3 text-purple-400 shrink-0" />
                                          <span>LoginFrame.java</span>
                                        </div>
                                        <div
                                          onClick={() => setSelectedFilePath("src/main/java/com/hospital/view/DashboardFrame.java")}
                                          className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                            selectedFilePath === "src/main/java/com/hospital/view/DashboardFrame.java"
                                              ? "bg-blue-500/10 text-blue-400 font-bold"
                                              : "hover:bg-slate-800/40 text-slate-400"
                                          }`}
                                        >
                                          <FileCode className="w-3 h-3 text-purple-400 shrink-0" />
                                          <span>DashboardFrame.java</span>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* resources/ containing SQL files */}
                        <div
                          onClick={() => toggleDirectory("resources")}
                          className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded cursor-pointer"
                        >
                          {treeToggles["resources"] ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                          <Folder className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="font-mono flex-1">resources</span>
                        </div>

                        {treeToggles["resources"] && (
                          <div className="pl-4 border-l border-slate-800 space-y-1 ml-3" id="tree-lvl-3-res">
                            <div
                              onClick={() => toggleDirectory("database")}
                              className="flex items-center gap-1.5 py-1 px-1.5 hover:bg-slate-800/60 rounded"
                            >
                              {treeToggles["database"] ? <ChevronDown className="w-3.5 h-3.5 text-slate-500" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                              <Folder className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span className="font-mono">database</span>
                            </div>
                            {treeToggles["database"] && (
                              <div className="pl-4 ml-1.5 space-y-1">
                                <div
                                  onClick={() => setSelectedFilePath("src/main/resources/database/schema.sql")}
                                  className={`flex items-center gap-1.5 py-1 px-1.5 rounded cursor-pointer font-mono text-[11px] ${
                                    selectedFilePath === "src/main/resources/database/schema.sql"
                                      ? "bg-blue-500/10 text-blue-400 font-bold"
                                      : "hover:bg-slate-800/40 text-slate-400"
                                  }`}
                                >
                                  <FileCode className="w-3 h-3 text-amber-400 shrink-0" />
                                  <span>schema.sql</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800/60 pt-4 mt-8 flex flex-col gap-2 font-sans" id="ide-quick-notes">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">
              Execution context
            </span>
            <p className="text-[10px] text-slate-405 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800/50">
              Double-click file leaves or nodes to load source streams. These classes compile under Maven JDK-17 specs.
            </p>
          </div>
        </div>

        {/* Right 3 columns: Beautiful Styled Monokai Editor view */}
        <div className="lg:col-span-3 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col justify-between overflow-hidden relative" id="ide-editor-panel">
          {/* Editor Header Bar */}
          <div className="bg-slate-900 border-b border-slate-800 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs" id="editor-header">
            <div className="flex items-center gap-2" id="editing-indicator">
              <Terminal className="w-4 h-4 text-blue-400 shrink-0" />
              <div className="text-left">
                <p className="font-mono text-[11px] font-bold text-slate-200">
                  {selectedFile.path}
                </p>
                <p className="text-[10px] text-slate-500 font-medium">
                  {selectedFile.description}
                </p>
              </div>
            </div>

            {/* Quick Utility controls to copy and download */}
            <div className="flex items-center gap-2 self-start sm:self-center" id="editor-tools">
              <button
                onClick={handleCopyCode}
                className="bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700/65 text-slate-300 font-bold px-3.5 py-1.5 rounded-lg text-[11px] tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5"
                id="btn-copy-code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy Code"}
              </button>
              <button
                onClick={handleDownloadFile}
                className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-3.5 py-1.5 rounded-lg text-[11px] tracking-wide shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                id="btn-download-active-file"
              >
                <Download className="w-3.5 h-3.5 text-inherit" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Interactive Code Pre Area with formatted line numbering */}
          <div className="flex-1 overflow-auto max-h-[500px] bg-slate-950 text-slate-300 font-mono text-[11px] leading-6 flex p-4 styled-scrollbar selection:bg-blue-500 selection:text-white" id="ide-editor-container">
            {/* Pseudo-line numbers gutter */}
            <div className="text-right text-slate-600 select-none pr-4 border-r border-slate-800 shrink-0 w-8" id="gutter-lines">
              {selectedFile.code.split("\n").map((_, i) => (
                <div key={i} className="text-[10px]" id={`gu-ln-${i + 1}`}>
                  {i + 1}
                </div>
              ))}
            </div>

            {/* True syntax editor simulation highlight container */}
            <pre className="pl-4 text-left font-mono overflow-x-auto whitespace-pre block w-full" id="source-code-stream">
              <code className="block select-text" id="raw-code">
                {selectedFile.code}
              </code>
            </pre>
          </div>

          {/* Editor status indicator info bar */}
          <div className="bg-slate-900 border-t border-slate-800/80 px-5 py-2 flex items-center justify-between text-[10px] text-slate-500 font-medium font-mono" id="editor-footer">
            <span>Encoding: UTF-8</span>
            <span>Language Model: Java/MVC Blueprint</span>
            <span>Lines Count: {selectedFile.code.split("\n").length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
