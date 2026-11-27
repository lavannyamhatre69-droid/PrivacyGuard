import React from 'react';
import {
  Shield,
  Lock,
  Cpu,
  AlertTriangle,
  Server,
} from 'lucide-react';

export const SecurityAuditView: React.FC<{ onLaunchWorkspace: () => void }> = ({ onLaunchWorkspace }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Title */}
      <div className="pb-6 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
          <span className="font-mono text-xs text-emerald-400 uppercase tracking-wider font-semibold">
            Trust & Security Architecture
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
          Security Controls & Transparency Disclosures
        </h1>
        <p className="text-sm text-slate-400 mt-1 max-w-3xl">
          Detailed technical review of PrivacyGuard AI data flow, threat boundaries, Google Gemini API integration, and compliance limitations.
        </p>
      </div>

      {/* Grid: 3 Core Guarantees */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md space-y-3">
          <div className="p-3 w-fit rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">
            Zero Persistent Retention
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            PrivacyGuard AI has no backend database, no file disk storage, and no cache of user submitted text. Text is processed solely in-memory within the lifecycle of the request and immediately garbage collected.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md space-y-3">
          <div className="p-3 w-fit rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
            <Server className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">
            Server-Only Secret Isolation
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            The Google Gemini API credential (<code className="font-mono text-cyan-300">GEMINI_API_KEY</code>) is strictly configured as a server-side environment variable and never bundled or exposed into client JavaScript.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md space-y-3">
          <div className="p-3 w-fit rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Shield className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">
            Log Sanitization & Telemetry Hygiene
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Application logs explicitly exclude the submitted text and detected PII values. Backend console logs report only anonymized metrics: character length, entity count, processing duration, and engine category.
          </p>
        </div>
      </div>

      {/* External AI Processing Disclosure */}
      <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs font-semibold uppercase tracking-wider">
          <Cpu className="w-4 h-4" />
          <span>External AI Service Processing Notice</span>
        </div>
        <h2 className="text-xl font-bold text-white">
          How Google Gemini API Is Utilized
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          When the user selects <strong className="text-cyan-300">Hybrid AI Mode</strong>, submitted text is forwarded via encrypted TLS from the serverless API to Google's Gemini models using the official <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">@google/genai</code> SDK.
        </p>
        <div className="space-y-2 text-xs text-slate-400 font-mono">
          <p>
            • Text sent to Google Gemini is processed under Google Cloud enterprise terms and privacy policies.
          </p>
          <p>
            • If you require that data never leaves your environment, select <strong className="text-emerald-300">Local Shield Mode</strong>. In Local Shield Mode, all detection and masking is executed locally via deterministic regex algorithms.
          </p>
        </div>
      </div>

      {/* Regulatory & Compliance Disclaimer */}
      <div className="rounded-2xl bg-slate-900/80 border border-amber-500/30 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-semibold uppercase tracking-wider">
          <AlertTriangle className="w-4 h-4" />
          <span>Regulatory & Compliance Limitations</span>
        </div>
        <h2 className="text-xl font-bold text-white">
          Data Minimization Aid, Not a Compliance Certification
        </h2>
        <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
          <p>
            PrivacyGuard AI provides automated pattern detection and LLM-assisted classification to assist developers, support agents, and security practitioners in practicing <em>data minimization</em> before disseminating text.
          </p>
          <p className="text-amber-200/90 font-medium bg-amber-500/10 p-4 rounded-xl border border-amber-500/20">
            <strong>Legal Notice:</strong> This software does NOT claim formal compliance with HIPAA, GDPR, PCI-DSS, FERPA, or other statutory regimes without an independent qualified third-party audit and appropriate Business Associate Agreements (BAAs). The risk score provided is an application-defined algorithmic indicator.
          </p>
        </div>
      </div>

      {/* Detection Engine Comparison Matrix */}
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md p-6 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            Detection Mechanism Comparison Matrix
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Understanding the strengths and trade-offs of Deterministic Algorithms vs Gemini AI Contextual Modeling.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4">CAPABILITY</th>
                <th className="py-3 px-4">DETERMINISTIC REGEX / LUHN</th>
                <th className="py-3 px-4">GOOGLE GEMINI AI (SDK)</th>
                <th className="py-3 px-4">HYBRID MERGER (DEFAULT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Credit Card Validation</td>
                <td className="py-3 px-4 text-emerald-400">Luhn 100% exact match</td>
                <td className="py-3 px-4 text-slate-400">Contextual association</td>
                <td className="py-3 px-4 text-cyan-300">Full validation + context</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">SSN & Government IDs</td>
                <td className="py-3 px-4 text-emerald-400">Area/Group/Serial checks</td>
                <td className="py-3 px-4 text-slate-400">Identifies national IDs</td>
                <td className="py-3 px-4 text-cyan-300">Deduplicated high-confidence</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Unstructured Names</td>
                <td className="py-3 px-4 text-slate-400">Limited to common titles</td>
                <td className="py-3 px-4 text-emerald-400">Superior NLP context</td>
                <td className="py-3 px-4 text-cyan-300">Context-rich entity capture</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">API Keys & Tokens</td>
                <td className="py-3 px-4 text-emerald-400">AKIA, ghp_, Bearer prefixes</td>
                <td className="py-3 px-4 text-slate-400">Variable assignment clues</td>
                <td className="py-3 px-4 text-cyan-300">High-priority secret isolation</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-white">Offline Capability</td>
                <td className="py-3 px-4 text-emerald-400">100% local, no network</td>
                <td className="py-3 px-4 text-rose-400">Requires TLS API network</td>
                <td className="py-3 px-4 text-emerald-400">Seamless fallback to local</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center py-6">
        <button
          onClick={onLaunchWorkspace}
          className="px-6 py-3 rounded-xl font-semibold text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 shadow-cyber-cyan transition-all"
        >
          <span>Return to Detection Workspace</span>
        </button>
      </div>
    </div>
  );
};
