"use client";

import React, { useState, useEffect } from "react";
import { GrievanceAnalysis, PriorityLevel } from "@/types";
import { getStoredGrievances } from "@/lib/storage";
import {
  ShieldAlert,
  Clock,
  CheckCircle,
  Building2,
  TrendingUp,
  FileText,
  AlertTriangle,
  ArrowRight,
  Filter,
} from "lucide-react";

interface DashboardOverviewProps {
  onSelectGrievance: (item: GrievanceAnalysis) => void;
  onNewGrievance: () => void;
}

export default function DashboardOverview({
  onSelectGrievance,
  onNewGrievance,
}: DashboardOverviewProps) {
  const [items, setItems] = useState<GrievanceAnalysis[]>([]);
  const [filterDept, setFilterDept] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");

  useEffect(() => {
    setItems(getStoredGrievances());
  }, []);

  const total = items.length;
  const criticalHigh = items.filter(
    (x) => x.priority === "CRITICAL" || x.priority === "HIGH"
  ).length;
  const pending = total; // in prototype all recent are pending
  const resolved = 0;

  // Department distribution
  const deptCounts: Record<string, number> = {};
  items.forEach((item) => {
    deptCounts[item.department] = (deptCounts[item.department] || 0) + 1;
  });

  // Priority distribution
  const priorityCounts: Record<PriorityLevel, number> = {
    CRITICAL: 0,
    HIGH: 0,
    MEDIUM: 0,
    LOW: 0,
  };
  items.forEach((item) => {
    if (priorityCounts[item.priority] !== undefined) {
      priorityCounts[item.priority]++;
    }
  });

  const filteredItems = items.filter((x) => {
    if (filterDept !== "all" && x.department !== filterDept) return false;
    if (filterPriority !== "all" && x.priority !== filterPriority) return false;
    return true;
  });

  const uniqueDepartments = Array.from(new Set(items.map((x) => x.department)));

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-sky-400 font-bold">
            Civic Intelligence Command Center
          </span>
          <h2 className="text-2xl font-bold mt-1">Grievance Overview & Triage</h2>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Real-time citizen grievance detection, priority evaluation, and departmental routing powered by Sarvam AI.
          </p>
        </div>
        <button
          onClick={onNewGrievance}
          className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-semibold text-sm shadow-md transition flex items-center gap-2"
        >
          <span>Analyze Grievance</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase">Total Analyzed</span>
            <FileText className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{total}</div>
          <span className="text-[11px] text-slate-500 mt-1 block">Local prototype records</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase">High / Critical</span>
            <AlertTriangle className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-bold text-orange-600">{criticalHigh}</div>
          <span className="text-[11px] text-slate-500 mt-1 block">Requires urgent response</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase">Pending Triage</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-700">{pending}</div>
          <span className="text-[11px] text-slate-500 mt-1 block">Under administrative queue</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase">Resolved</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-600">{resolved}</div>
          <span className="text-[11px] text-slate-500 mt-1 block">Closed grievance files</span>
        </div>
      </div>

      {/* Analytics Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Department Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-600" />
            Departmental Volume
          </h3>
          {Object.keys(deptCounts).length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No grievance data yet. Analyze your first complaint.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(deptCounts).map(([dept, count]) => {
                const pct = Math.round((count / (total || 1)) * 100);
                return (
                  <div key={dept}>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <span>{dept}</span>
                      <span className="text-slate-500">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-sky-600 h-full rounded-full"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Priority Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-sky-600" />
            Severity & Priority Breakdown
          </h3>
          {total === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No grievance data yet. Analyze your first complaint.</p>
          ) : (
            <div className="space-y-3">
              {[
                { key: "CRITICAL", label: "Critical Priority", color: "bg-red-500", count: priorityCounts.CRITICAL },
                { key: "HIGH", label: "High Priority", color: "bg-orange-500", count: priorityCounts.HIGH },
                { key: "MEDIUM", label: "Medium Priority", color: "bg-amber-500", count: priorityCounts.MEDIUM },
                { key: "LOW", label: "Low Priority", color: "bg-emerald-500", count: priorityCounts.LOW },
              ].map(({ key, label, color, count }) => {
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={key}>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <span>{label}</span>
                      <span className="text-slate-500">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`${color} h-full rounded-full`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Grievances Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Grievance Dossiers</h3>
            <p className="text-xs text-slate-500 mt-0.5">Click any dossier to view full AI triage and petition</p>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="text-xs rounded-lg border border-slate-200 px-2.5 py-1.5 bg-white text-slate-700 outline-none"
            >
              <option value="all">All Departments</option>
              {uniqueDepartments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="text-xs rounded-lg border border-slate-200 px-2.5 py-1.5 bg-white text-slate-700 outline-none"
            >
              <option value="all">All Priorities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-500">No grievances match the current selection.</p>
            <button
              onClick={onNewGrievance}
              className="mt-3 text-xs font-semibold text-sky-600 hover:text-sky-700 underline"
            >
              + Submit or test a sample grievance
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200/60">
                <tr>
                  <th className="px-6 py-3">Reference ID</th>
                  <th className="px-6 py-3">Grievance Title & Summary</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Priority</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelectGrievance(item)}
                    className="hover:bg-sky-50/40 cursor-pointer transition"
                  >
                    <td className="px-6 py-4 font-mono font-medium text-sky-600">
                      {item.id}
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <div className="font-semibold text-slate-900 line-clamp-1">
                        {item.grievance_title}
                      </div>
                      <div className="text-slate-500 line-clamp-1 mt-0.5">
                        {item.summary}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {item.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          item.priority === "CRITICAL"
                            ? "bg-red-100 text-red-700"
                            : item.priority === "HIGH"
                            ? "bg-orange-100 text-orange-700"
                            : item.priority === "MEDIUM"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {item.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sky-600 font-medium hover:underline">
                        View Dossier
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

