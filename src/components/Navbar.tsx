"use client";

import React from "react";
import { ShieldCheck, Sparkles, LayoutDashboard, FilePlus, BookOpen } from "lucide-react";

interface NavbarProps {
  currentView: "home" | "analyze" | "dashboard" | "results";
  onNavigate: (view: "home" | "analyze" | "dashboard") => void;
}

export default function Navbar({ currentView, onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div
          onClick={() => onNavigate("home")}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20 group-hover:scale-105 transition">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                JanSuno AI
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400 border border-sky-500/30">
                Sarvam Engine
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Your Voice. Your Rights. Your Grievance, Understood.
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => onNavigate("home")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              currentView === "home"
                ? "bg-slate-800 text-sky-400 border border-slate-700"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            Home
          </button>

          <button
            onClick={() => onNavigate("dashboard")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              currentView === "dashboard"
                ? "bg-slate-800 text-sky-400 border border-slate-700"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Triage</span> Dashboard
          </button>

          <button
            onClick={() => onNavigate("analyze")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              currentView === "analyze" || currentView === "results"
                ? "bg-sky-600 text-white shadow-md shadow-sky-600/30"
                : "bg-sky-600/90 hover:bg-sky-500 text-white"
            }`}
          >
            <FilePlus className="w-3.5 h-3.5" />
            New Grievance
          </button>
        </nav>
      </div>
    </header>
  );
}

