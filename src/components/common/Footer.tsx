import React from 'react';
import { Shield, Lock, Cpu, ExternalLink } from 'lucide-react';

export const Footer: React.FC<{ onNavigateToSecurity: () => void }> = ({ onNavigateToSecurity }) => {
  return (
    <footer className="mt-20 border-t border-slate-800/80 bg-[#05080f]/90 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/30 text-cyan-400">
                <Shield className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-100 tracking-tight text-base">
                PrivacyGuard AI
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              AI-driven Personally Identifiable Information (PII) detection, redaction, and privacy risk assessment system. Built to safeguard sensitive data before submitting prompts to LLMs, sharing tickets, or exporting public documents.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-cyan-400">
                <Cpu className="w-3.5 h-3.5" />
                Google Gemini API
              </span>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-emerald-400">
                <Lock className="w-3.5 h-3.5" />
                Zero Data Retention
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3 font-mono">
              System Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#features" className="hover:text-cyan-400 transition-colors">
                  Core Capabilities
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">
                  Detection Pipeline
                </a>
              </li>
              <li>
                <button
                  onClick={onNavigateToSecurity}
                  className="hover:text-cyan-400 transition-colors text-left"
                >
                  Architecture & Disclosures
                </button>
              </li>
              <li>
                <a
                  href="https://aistudio.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-cyan-400 transition-colors"
                >
                  Google AI Studio <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Legal and Compliance notice */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3 font-mono">
              Important Disclosures
            </h4>
            <p className="text-[11px] leading-relaxed text-slate-400 mb-2">
              PrivacyGuard AI risk metrics are application-defined indicators intended to aid data minimization. They do not constitute formal legal, HIPAA, GDPR, or PCI-DSS certifications.
            </p>
            <p className="text-[11px] leading-relaxed text-slate-400">
              When Hybrid AI mode is enabled, text is processed through Google's Gemini API subject to Google Cloud terms. In Local Shield mode, text never leaves your local runtime.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} PrivacyGuard AI. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] text-cyan-400/80">
              v1.0.0-production
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
