"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import LandingHero from "@/components/LandingHero";
import GrievanceForm from "@/components/GrievanceForm";
import AnalysisResults from "@/components/AnalysisResults";
import DashboardOverview from "@/components/DashboardOverview";
import { GrievanceAnalysis } from "@/types";
import { DEMO_PRESETS } from "@/lib/storage";

export default function Home() {
  const [view, setView] = useState<"home" | "analyze" | "dashboard" | "results">("home");
  const [currentGrievance, setCurrentGrievance] = useState<GrievanceAnalysis | null>(null);

  const handleAnalysisComplete = (result: GrievanceAnalysis) => {
    setCurrentGrievance(result);
    setView("results");
  };

  const handleSelectPreset = (preset: typeof DEMO_PRESETS[0]) => {
    setView("analyze");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentView={view}
        onNavigate={(newView) => {
          setView(newView);
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === "home" && (
          <LandingHero
            onStartAnalysis={() => setView("analyze")}
            onExploreDashboard={() => setView("dashboard")}
            onSelectPreset={handleSelectPreset}
          />
        )}

        {view === "analyze" && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Lodge a Citizen Grievance
              </h2>
              <p className="text-xs text-slate-500">
                Speak or write in Marathi, Hindi, English, Tamil, Telugu, or Bengali. Sarvam AI will triage and structure your complaint.
              </p>
            </div>
            <GrievanceForm onAnalysisComplete={handleAnalysisComplete} />
          </div>
        )}

        {view === "results" && currentGrievance && (
          <div className="max-w-4xl mx-auto">
            <AnalysisResults
              data={currentGrievance}
              onReset={() => setView("analyze")}
            />
          </div>
        )}

        {view === "dashboard" && (
          <DashboardOverview
            onSelectGrievance={(item) => {
              setCurrentGrievance(item);
              setView("results");
            }}
            onNewGrievance={() => setView("analyze")}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            <strong>JanSuno AI</strong> — Sovereign Civic Tech Platform powered by Sarvam AI.
          </p>
          <p className="text-[11px] text-slate-400">
            Hackathon prototype demonstration. Local tracking only; not an official government portal.
          </p>
        </div>
      </footer>
    </div>
  );
}

