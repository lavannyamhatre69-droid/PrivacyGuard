import React from 'react';
import { useSession } from '../../context/SessionContext';
import { RiskBadge } from '../common/Badge';
import {
  FileText,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Activity,
  Trash2,
  ArrowRight,
  Sparkles,
  BarChart3,
  Clock,
  Layers,
} from 'lucide-react';

interface DashboardViewProps {
  onOpenWorkspace: () => void;
  onLoadSample: (sampleId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenWorkspace, onLoadSample }) => {
  const { stats, clearSessionStats } = useSession();

  const getRiskColor = (score: number) => {
    if (score >= 65) return 'text-rose-400';
    if (score >= 25) return 'text-amber-400';
    return 'text-emerald-400';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <span className="font-mono text-xs text-cyan-400 uppercase tracking-wider font-semibold">
              Live Session Telemetry
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            Privacy & Detection Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            In-memory analytics for current browsing session. Zero persistent sensitive text retained.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {stats.documentsAnalyzed > 0 && (
            <button
              onClick={clearSessionStats}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 transition-colors"
              title="Reset session telemetry"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Session</span>
            </button>
          )}
          <button
            onClick={onOpenWorkspace}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyber-cyan transition-all"
          >
            <Sparkles className="w-4 h-4 fill-slate-950" />
            <span>Analyze New Text</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Analyzed */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Documents Analyzed
            </span>
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              {stats.documentsAnalyzed}
            </span>
            <span className="text-xs text-slate-500 font-mono">records</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Current session scan volume
          </p>
        </div>

        {/* Entities Detected */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              PII Entities Found
            </span>
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-rose-300 font-mono">
              {stats.totalEntitiesDetected}
            </span>
            <span className="text-xs text-slate-500 font-mono">sensitive spans</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            High & medium exposure tokens
          </p>
        </div>

        {/* Protected Documents */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Protected Exports
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-300 font-mono">
              {stats.protectedDocuments}
            </span>
            <span className="text-xs text-slate-500 font-mono">sanitized</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Copied or downloaded safely
          </p>
        </div>

        {/* Average Risk Index */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Avg Exposure Score
            </span>
            <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold font-mono ${getRiskColor(stats.averageRiskScore)}`}>
              {stats.averageRiskScore}
            </span>
            <span className="text-xs text-slate-500 font-mono">/ 100</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Weighted session risk score
          </p>
        </div>
      </div>

      {/* Main Content Grid: Recent Activity & Quick Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Recent Activity Log (2 cols on large screen) */}
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/50 border border-slate-800/90 backdrop-blur-md p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">
                Session Audit Timeline
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500">
              Zero Raw Content Kept
            </span>
          </div>

          {stats.activityLog.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-slate-800 rounded-xl">
              <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center mx-auto mb-3 text-slate-500">
                <Clock className="w-6 h-6" />
              </div>
              <p className="text-slate-300 font-medium text-sm">
                No activity logged yet in this session
              </p>
              <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto">
                Run an analysis in the Detection Workspace or load a sample scenario below to populate audit telemetry.
              </p>
              <button
                onClick={onOpenWorkspace}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors"
              >
                <span>Launch Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">TIMESTAMP</th>
                    <th className="pb-3 font-semibold">DOCUMENT TYPE</th>
                    <th className="pb-3 font-semibold">LENGTH</th>
                    <th className="pb-3 font-semibold">DETECTIONS</th>
                    <th className="pb-3 font-semibold">RISK LEVEL</th>
                    <th className="pb-3 font-semibold">ENGINE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {stats.activityLog.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 text-slate-400 whitespace-nowrap">
                        {entry.timestamp}
                      </td>
                      <td className="py-3 text-slate-200 font-sans font-medium whitespace-nowrap">
                        {entry.documentType}
                      </td>
                      <td className="py-3 text-slate-400 whitespace-nowrap">
                        {entry.characterCount} chars
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                          {entry.entityCount} items
                        </span>
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <RiskBadge level={entry.riskLevel} score={entry.riskScore} />
                      </td>
                      <td className="py-3 text-slate-400 whitespace-nowrap">
                        <span className="text-[11px] text-slate-400">
                          {entry.modeUsed === 'gemini-hybrid'
                            ? 'Gemini Hybrid'
                            : entry.modeUsed === 'local-fallback'
                            ? 'Local Fallback'
                            : 'Rule Engine'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Quick Synthetic Scenarios */}
        <div className="rounded-2xl bg-slate-900/50 border border-slate-800/90 backdrop-blur-md p-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Layers className="w-5 h-5 text-purple-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">
                Quick Test Scenarios
              </h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Instantly test with pre-configured synthetic documents containing diverse PII types:
            </p>
          </div>

          <div className="space-y-3">
            {[
              { id: 'healthcare-record', title: 'Healthcare Consultation', cat: 'Medical & SSN', color: 'border-pink-500/30' },
              { id: 'devops-log', title: 'DevOps Incident Server Log', cat: 'AWS Keys & Passwords', color: 'border-rose-500/30' },
              { id: 'support-ticket', title: 'Customer Support Ticket', cat: 'Credit Card & Address', color: 'border-amber-500/30' },
              { id: 'financial-wire', title: 'Bank Wire Transfer', cat: 'IBAN & Routing Number', color: 'border-blue-500/30' },
              { id: 'resume-cv', title: 'Executive HR Resume', cat: 'Contact & Addresses', color: 'border-emerald-500/30' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => onLoadSample(s.id)}
                className={`w-full text-left p-3.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 border ${s.color} transition-all group flex items-center justify-between`}
              >
                <div>
                  <h4 className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">
                    {s.title}
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">
                    {s.cat}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-transform group-hover:translate-x-1" />
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400 font-mono space-y-1.5">
            <div className="flex items-center gap-2 text-cyan-400 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Session Isolation Notice</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Closing this browser tab automatically clears all session memory. No cookies or server databases are used to store your inspection records.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
