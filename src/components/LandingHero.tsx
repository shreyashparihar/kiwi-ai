"use client";

import React from "react";
import {
  Mic,
  Brain,
  FileCheck,
  Languages,
  Shield,
  ArrowRight,
  Sparkles,
  Building,
  CheckCircle,
} from "lucide-react";
import { DEMO_PRESETS } from "@/lib/storage";

interface LandingHeroProps {
  onStartAnalysis: () => void;
  onExploreDashboard: () => void;
  onSelectPreset: (preset: typeof DEMO_PRESETS[0]) => void;
}

export default function LandingHero({
  onStartAnalysis,
  onExploreDashboard,
  onSelectPreset,
}: LandingHeroProps) {
  return (
    <div className="space-y-16 py-6">
      {/* Hero Header */}
      <div className="text-center max-w-4xl mx-auto space-y-6 pt-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-sky-600" />
          <span>Sovereign Indian Citizen Grievance Intelligence</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
          Every Voice Deserves{" "}
          <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-teal-600 bg-clip-text text-transparent">
            to Be Heard.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Transform unstructured citizen complaints spoken or written in any Indian language
          into structured, classified, prioritized, and actionable formal administrative petitions.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onStartAnalysis}
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl text-white font-semibold text-sm bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 shadow-lg shadow-sky-600/25 transition flex items-center justify-center gap-2 group"
          >
            <span>Analyze a Grievance</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </button>

          <button
            onClick={onExploreDashboard}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-slate-700 font-semibold text-sm bg-white hover:bg-slate-50 border border-slate-300 shadow-sm transition"
          >
            Explore Dashboard & Triage
          </button>
        </div>

        {/* Live Demo Quick Buttons */}
        <div className="pt-6">
          <span className="text-xs uppercase tracking-wider text-slate-400 font-bold block mb-3">
            Quick Try Live Civic Scenarios
          </span>
          <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
            {DEMO_PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => onSelectPreset(p)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-sky-700 border border-slate-200 text-xs font-medium text-slate-700 transition"
              >
                👉 {p.title} ({p.languageName.split(" ")[0]})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Step Workflow */}
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-slate-900">How JanSuno AI Works</h2>
          <p className="text-xs text-slate-500 mt-1">End-to-end intelligence powered by Sarvam sovereign models</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
              <Mic className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-sky-600 uppercase tracking-wider">Step 01</span>
            <h3 className="text-lg font-bold text-slate-900 mt-1 mb-2">Speak or Type</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Citizens submit complaints via audio voice recordings or plain text in Marathi, Hindi, English, and other regional languages.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Brain className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Step 02</span>
            <h3 className="text-lg font-bold text-slate-900 mt-1 mb-2">Sarvam-105B Triage</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              AI detects legitimate grievances, identifies the exact municipal/state department, scores severity (0-100), and assigns priority.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
              <FileCheck className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">Step 03</span>
            <h3 className="text-lg font-bold text-slate-900 mt-1 mb-2">Actionable Dossier</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Generates formal administrative petitions, cross-lingual translations, tracking reference codes, and downloadable PDF dossiers.
            </p>
          </div>
        </div>
      </div>

      {/* Multilingual Support Banner */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl p-8 sm:p-10 text-white max-w-6xl mx-auto shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-sky-400 text-xs font-semibold mb-3">
              <Languages className="w-3.5 h-3.5" />
              <span>Full Indic Language Coverage</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              Empowering India's Diverse Linguistic Landscape
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Language should never be a barrier to justice or civic rights. JanSuno AI natively parses colloquial terms, dialects, and complex grievances across official Indian scheduled languages.
            </p>

            <div className="flex flex-wrap gap-2">
              {[
                "मराठी (Marathi)",
                "हिन्दी (Hindi)",
                "English",
                "தமிழ் (Tamil)",
                "తెలుగు (Telugu)",
                "বাংলা (Bengali)",
              ].map((lang) => (
                <span
                  key={lang}
                  className="px-3 py-1 rounded-lg bg-white/10 text-slate-200 text-xs font-medium border border-white/10"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/80 backdrop-blur rounded-2xl p-6 border border-slate-700 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              Sovereign AI Guarantees
            </h4>
            <ul className="space-y-3 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Zero Hallucination: Preserves factual citizen problem statements without fabricating unmentioned evidence.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Government Department Routing: Maps issues to Public Works, Water Supply, Electricity, Health, and Police.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>Audio Saaras Engine: High-fidelity speech-to-text directly from user's microphone.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

