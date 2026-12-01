"use client";

import React, { useState } from "react";
import { GrievanceAnalysis, SupportedLanguage } from "@/types";
import { DEMO_PRESETS, saveGrievance } from "@/lib/storage";
import VoiceRecorder from "./VoiceRecorder";
import { Sparkles, Loader2, ArrowRight, MapPin, User, Phone, Globe, HelpCircle } from "lucide-react";

interface GrievanceFormProps {
  onAnalysisComplete: (result: GrievanceAnalysis) => void;
}

const LANGUAGES = [
  { code: "mr-IN", label: "मराठी (Marathi)" },
  { code: "hi-IN", label: "हिन्दी (Hindi)" },
  { code: "en-IN", label: "English" },
  { code: "ta-IN", label: "தமிழ் (Tamil)" },
  { code: "te-IN", label: "తెలుగు (Telugu)" },
  { code: "bn-IN", label: "বাংলা (Bengali)" },
];

const ANALYSIS_STEPS = [
  "1. Parsing citizen complaint with Sarvam-105B...",
  "2. Identifying responsible government department & category...",
  "3. Calculating urgency & severity metric (0-100)...",
  "4. Drafting formal administrative petition & action plan...",
];

export default function GrievanceForm({ onAnalysisComplete }: GrievanceFormProps) {
  const [complaint, setComplaint] = useState("");
  const [language, setLanguage] = useState<string>("mr-IN");
  const [citizenName, setCitizenName] = useState("");
  const [location, setLocation] = useState("");
  const [contact, setContact] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const applyPreset = (preset: typeof DEMO_PRESETS[0]) => {
    setComplaint(preset.complaint);
    setLanguage(preset.language);
    setLocation(preset.location);
    setError(null);
  };

  const handleVoiceTranscription = (transcript: string, detectedLang: string) => {
    setComplaint((prev) => (prev ? `${prev} ${transcript}` : transcript));
    if (detectedLang && LANGUAGES.some((l) => l.code === detectedLang)) {
      setLanguage(detectedLang);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint.trim()) {
      setError("Please describe the grievance or use voice recording.");
      return;
    }

    setError(null);
    setIsLoading(true);
    setStepIndex(0);

    const stepInterval = setInterval(() => {
      setStepIndex((curr) => (curr < ANALYSIS_STEPS.length - 1 ? curr + 1 : curr));
    }, 1200);

    try {
      const res = await fetch("/api/analyze-grievance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complaint,
          language,
          location,
          citizen_name: citizenName,
          citizen_contact: contact,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Grievance analysis failed");
      }

      const result: GrievanceAnalysis = await res.json();
      saveGrievance(result);
      onAnalysisComplete(result);
    } catch (err: any) {
      console.error("Analysis submission error:", err);
      setError(err.message || "An unexpected error occurred while contacting Sarvam AI");
    } finally {
      clearInterval(stepInterval);
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-6 md:p-8">
      {/* Sample Complaint Presets */}
      <div className="mb-6 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <HelpCircle className="w-4 h-4 text-sky-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Try Sample Civic Scenarios (Instant Demo)
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {DEMO_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(preset)}
              className="text-left p-3 rounded-xl border border-slate-200 hover:border-sky-500 hover:bg-sky-50/50 transition group"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800 group-hover:text-sky-700">
                <span>{preset.title}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {preset.language.split("-")[0].toUpperCase()}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 line-clamp-1 mt-1">
                {preset.complaint}
              </p>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Main Complaint Area */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <span>Citizen Complaint Description</span>
              <span className="text-red-500">*</span>
            </label>
            <VoiceRecorder
              preferredLanguage={language}
              onTranscriptionComplete={handleVoiceTranscription}
            />
          </div>

          <textarea
            value={complaint}
            onChange={(e) => setComplaint(e.target.value)}
            rows={5}
            placeholder="Describe the problem in plain words (e.g. Marathi, Hindi, English). You can mention water shortages, uncollected garbage, power cut duration, broken roads, or public health hazards..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none text-slate-800 text-sm placeholder:text-slate-400 transition"
          />

          <div className="flex justify-between items-center text-xs text-slate-400 mt-1">
            <span>Supports Marathi, Hindi, Tamil, Telugu, Bengali & English</span>
            <span>{complaint.length} characters</span>
          </div>
        </div>

        {/* Metadata Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              Language Context
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-700 focus:border-sky-500 outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              Location / Ward / Area
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Shivaji Nagar, Ward 12"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 text-slate-700 focus:border-sky-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" />
              Citizen Name (Optional)
            </label>
            <input
              type="text"
              value={citizenName}
              onChange={(e) => setCitizenName(e.target.value)}
              placeholder="e.g. Ramesh Patil"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 text-slate-700 focus:border-sky-500 outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* Submit & Step Status */}
        <div>
          <button
            type="submit"
            disabled={isLoading || !complaint.trim()}
            className="w-full py-3.5 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 shadow-md shadow-sky-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing Grievance...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Analyze Grievance with Sarvam AI</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>

          {isLoading && (
            <div className="mt-3 p-3 bg-sky-50/80 border border-sky-100 rounded-xl">
              <div className="flex items-center gap-2 text-xs font-medium text-sky-800">
                <span className="w-2 h-2 rounded-full bg-sky-600 animate-ping"></span>
                <span>{ANALYSIS_STEPS[stepIndex]}</span>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

