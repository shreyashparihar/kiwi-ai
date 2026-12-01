"use client";

import React, { useState } from "react";
import { GrievanceAnalysis, PriorityLevel, SupportedLanguage } from "@/types";
import { generateGrievancePDF } from "@/lib/pdf";
import {
  ShieldAlert,
  Building2,
  Tag,
  AlertTriangle,
  FileText,
  Copy,
  Check,
  Download,
  Languages,
  CheckCircle2,
  MapPin,
  Users,
  Lightbulb,
  Edit3,
  Loader2,
} from "lucide-react";

interface AnalysisResultsProps {
  data: GrievanceAnalysis;
  onReset?: () => void;
}

const PRIORITY_STYLES: Record<
  PriorityLevel,
  { bg: string; text: string; border: string; label: string }
> = {
  LOW: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    label: "LOW PRIORITY",
  },
  MEDIUM: {
    bg: "bg-amber-50",
    text: "text-amber-800",
    border: "border-amber-200",
    label: "MEDIUM PRIORITY",
  },
  HIGH: {
    bg: "bg-orange-50",
    text: "text-orange-800",
    border: "border-orange-200",
    label: "HIGH PRIORITY",
  },
  CRITICAL: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    label: "CRITICAL PRIORITY",
  },
};

const TRANSLATION_LANGUAGES: { code: SupportedLanguage; label: string }[] = [
  { code: "en-IN", label: "English" },
  { code: "hi-IN", label: "Hindi (हिन्दी)" },
  { code: "mr-IN", label: "Marathi (मराठी)" },
  { code: "ta-IN", label: "Tamil (தமிழ்)" },
  { code: "te-IN", label: "Telugu (తెలుగు)" },
  { code: "bn-IN", label: "Bengali (বাংলা)" },
];

export default function AnalysisResults({ data, onReset }: AnalysisResultsProps) {
  const [activeTab, setActiveTab] = useState<"analysis" | "formal">("analysis");
  const [formalSubject, setFormalSubject] = useState(data.formal_subject);
  const [formalLetter, setFormalLetter] = useState(data.formal_complaint);
  const [isEditing, setIsEditing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Translation state
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>("en-IN");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedVersion, setTranslatedVersion] = useState<string | null>(null);

  const priorityMeta = PRIORITY_STYLES[data.priority] || PRIORITY_STYLES.MEDIUM;

  const handleCopy = () => {
    const textToCopy = `SUBJECT: ${formalSubject}\n\n${formalLetter}`;
    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleTranslate = async (langCode: SupportedLanguage) => {
    setSelectedLang(langCode);
    if (langCode === "en-IN") {
      setTranslatedVersion(null);
      return;
    }

    setIsTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: formalLetter,
          source_language_code: "en-IN",
          target_language_code: langCode,
        }),
      });

      if (!res.ok) throw new Error("Translation failed");
      const resData = await res.json();
      setTranslatedVersion(resData.translated_text);
    } catch (err) {
      console.error("Translation error:", err);
      // Keep original draft without blocking modal popup
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      {/* Top Header Card */}
      <div className="bg-slate-900 text-white p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-sky-500/20 text-sky-400 font-mono text-xs font-semibold border border-sky-500/30">
              {data.id}
            </span>
            <span className="text-xs text-slate-400">
              Analyzed on {new Date(data.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => generateGrievancePDF({ ...data, formal_complaint: formalLetter, formal_subject: formalSubject })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium backdrop-blur transition"
            >
              <Download className="w-3.5 h-3.5" />
              Download Dossier (PDF)
            </button>
            {onReset && (
              <button
                onClick={onReset}
                className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-medium transition"
              >
                + New Analysis
              </button>
            )}
          </div>
        </div>

        <h2 className="text-xl md:text-2xl font-bold tracking-tight">
          {data.grievance_title}
        </h2>

        {/* Badges Bar */}
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${priorityMeta.bg} ${priorityMeta.text} ${priorityMeta.border}`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {priorityMeta.label}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700">
            <Building2 className="w-3.5 h-3.5 text-sky-400" />
            {data.department}
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700">
            <Tag className="w-3.5 h-3.5 text-teal-400" />
            {data.category}
          </div>

          <div className="text-xs text-slate-400 ml-auto">
            Language: <span className="text-white font-medium">{data.detected_language}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-slate-50/70 px-6 pt-3">
        <button
          onClick={() => setActiveTab("analysis")}
          className={`pb-3 px-4 font-semibold text-sm border-b-2 transition flex items-center gap-2 ${
            activeTab === "analysis"
              ? "border-sky-600 text-sky-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          AI Triage & Intelligence
        </button>
        <button
          onClick={() => setActiveTab("formal")}
          className={`pb-3 px-4 font-semibold text-sm border-b-2 transition flex items-center gap-2 ${
            activeTab === "formal"
              ? "border-sky-600 text-sky-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FileText className="w-4 h-4" />
          Official Formal Petition
        </button>
      </div>

      {/* Tab 1: AI Analysis */}
      {activeTab === "analysis" && (
        <div className="p-6 md:p-8 space-y-6">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase">
                  Severity Score
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {data.severity_score} / 100
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    data.severity_score >= 75
                      ? "bg-red-500"
                      : data.severity_score >= 50
                      ? "bg-orange-500"
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min(data.severity_score, 100)}%` }}
                ></div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase">
                  AI Detection Confidence
                </span>
                <span className="text-sm font-bold text-slate-900">
                  {data.confidence}%
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-600 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(data.confidence, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* AI Summary */}
          <div className="p-5 rounded-xl border border-sky-100 bg-sky-50/40">
            <h4 className="text-xs font-bold uppercase tracking-wider text-sky-800 mb-2 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-sky-600" />
              Executive Grievance Summary
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">
              {data.summary}
            </p>
          </div>

          {/* Reason for Priority */}
          <div className="p-5 rounded-xl border border-amber-100 bg-amber-50/30">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-2 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Priority Justification
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">
              {data.reason_for_priority}
            </p>
          </div>

          {/* Key Issues Chips */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Extracted Key Issues
            </h4>
            <div className="flex flex-wrap gap-2">
              {data.key_issues?.map((issue, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                  {issue}
                </span>
              ))}
            </div>
          </div>

          {/* Affected People & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start gap-3">
              <Users className="w-4 h-4 text-slate-500 mt-0.5" />
              <div>
                <span className="block text-xs font-medium text-slate-500">
                  Affected Demographic
                </span>
                <span className="text-sm font-semibold text-slate-800">
                  {data.affected_people || "General Public"}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start gap-3">
              <MapPin className="w-4 h-4 text-slate-500 mt-0.5" />
              <div>
                <span className="block text-xs font-medium text-slate-500">
                  Identified Location
                </span>
                <span className="text-sm font-semibold text-slate-800">
                  {data.location || "Location not specified"}
                </span>
              </div>
            </div>
          </div>

          {/* Recommended Action */}
          <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              Recommended Administrative Remediation
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">
              {data.recommended_action}
            </p>
          </div>
        </div>
      )}

      {/* Tab 2: Formal Grievance Letter */}
      {activeTab === "formal" && (
        <div className="p-6 md:p-8 space-y-6">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            {/* Multilingual Switcher */}
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-medium text-slate-600">Translate Letter:</span>
              <div className="flex flex-wrap gap-1">
                {TRANSLATION_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleTranslate(lang.code)}
                    disabled={isTranslating}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                      selectedLang === lang.code
                        ? "bg-sky-600 text-white"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                    }`}
                  >
                    {lang.label.split(" ")[0]}
                  </button>
                ))}
              </div>
              {isTranslating && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600 ml-1" />
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 transition"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {isEditing ? "Finish Editing" : "Edit Letter"}
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {isCopied ? "Copied" : "Copy Petition"}
              </button>
            </div>
          </div>

          {/* Letter Container */}
          <div className="border border-slate-200 rounded-xl p-6 md:p-8 bg-slate-50/30 font-serif space-y-4">
            <div className="border-b border-slate-200 pb-4">
              <span className="text-xs font-sans font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Official Subject
              </span>
              {isEditing ? (
                <input
                  type="text"
                  value={formalSubject}
                  onChange={(e) => setFormalSubject(e.target.value)}
                  className="w-full font-serif font-bold text-base px-3 py-1.5 rounded border border-slate-300 outline-none"
                />
              ) : (
                <h3 className="text-base font-bold text-slate-900">
                  {formalSubject}
                </h3>
              )}
            </div>

            <div>
              <span className="text-xs font-sans font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Petition Body
              </span>
              {isEditing ? (
                <textarea
                  value={formalLetter}
                  onChange={(e) => setFormalLetter(e.target.value)}
                  rows={14}
                  className="w-full font-serif text-sm px-3 py-2 rounded border border-slate-300 outline-none leading-relaxed"
                />
              ) : (
                <div className="text-slate-800 text-sm whitespace-pre-wrap leading-relaxed">
                  {translatedVersion || formalLetter}
                </div>
              )}
            </div>

            {translatedVersion && (
              <div className="mt-4 p-3 bg-sky-50 border border-sky-100 rounded-lg text-xs font-sans text-sky-800 flex items-center justify-between">
                <span>Displaying live translation in {selectedLang}.</span>
                <button
                  onClick={() => setTranslatedVersion(null)}
                  className="underline hover:text-sky-950"
                >
                  Show Original Draft
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

