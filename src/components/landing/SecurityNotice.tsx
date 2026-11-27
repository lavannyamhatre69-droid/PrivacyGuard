import React from 'react';
import { Shield, ExternalLink } from 'lucide-react';

export const SecurityNotice: React.FC<{ onNavigateToAudit: () => void }> = ({ onNavigateToAudit }) => {
  return (
    <section className="py-12 bg-slate-950/70 border-t border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-950/90 border border-slate-700/60 shadow-xl">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider font-semibold">
                <Shield className="w-4 h-4" />
                <span>Security & Privacy Architecture Transparency</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Zero Storage Retention & External AI Disclosure
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                PrivacyGuard AI is engineered with a strict <strong className="text-cyan-300">zero-retention guarantee</strong>: original text is never written to disk, databases, or application server logs.
              </p>
              <div className="space-y-2 pt-2 text-xs text-slate-400 leading-relaxed font-mono">
                <div className="flex items-start gap-2">
                  <span className="text-cyan-400 font-bold">•</span>
                  <span>
                    <strong>External AI Processing:</strong> When Hybrid Mode is enabled, submitted text is sent to Google's Gemini API for contextual analysis over encrypted TLS. If Local Shield Mode is chosen, processing stays strictly within the runtime.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>
                    <strong>Non-Certification Disclaimer:</strong> Risk ratings and privacy scores are application-defined metrics for data minimization assistance and do not constitute formal legal, HIPAA, GDPR, or PCI-DSS certifications.
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <button
                onClick={onNavigateToAudit}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Read Full Security Disclosure</span>
                <ExternalLink className="w-4 h-4 text-cyan-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
