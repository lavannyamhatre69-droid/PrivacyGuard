import React, { useState } from 'react';
import { Shield, Sparkles, Terminal, ArrowRight, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

interface HeroSectionProps {
  onOpenWorkspace: () => void;
  onExploreSample: (sampleId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenWorkspace, onExploreSample }) => {
  const [showMaskedPreview, setShowMaskedPreview] = useState(true);

  const rawSample = `Customer Inquiry - ID #4092
From: Amanda Chen (amanda.chen@innovate-tech.org)
Direct: +1 (415) 555-0192 | SSN: 312-45-6789
Billing Address: 840 Market Street, Suite 500, San Francisco, CA 94102
Please update the credit card on file: 4532 8901 2345 6785 (Exp: 10/29)`;

  const maskedSample = `Customer Inquiry - ID #4092
From: [PERSON] ([EMAIL])
Direct: [PHONE] | SSN: [GOVERNMENT_ID]
Billing Address: [ADDRESS]
Please update the credit card on file: [FINANCIAL_DATA] (Exp: 10/29)`;

  return (
    <section className="relative overflow-hidden pt-12 pb-20 lg:pt-16 lg:pb-28">
      {/* Background ambient cybersecurity glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-cyan-600/15 via-purple-600/15 to-transparent blur-[120px] pointer-events-none -z-10 rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Security badge pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-cyan-500/30 text-xs font-mono text-cyan-300 shadow-cyber-cyan mb-8">
          <Shield className="w-3.5 h-3.5 text-cyan-400" />
          <span>CYBERSECURITY DATA PROTECTION PLATFORM</span>
        </div>

        {/* Hero Heading */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.15]">
          Protect Your Data{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-sky-300 to-purple-400">
            Before You Share It.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-lg lg:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          AI-powered Personally Identifiable Information (PII) detection, redaction, and risk assessment system. Identify and sanitize sensitive data in documents, support tickets, logs, and LLM prompts with zero server data retention.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onOpenWorkspace}
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl font-semibold text-sm sm:text-base text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 shadow-cyber-cyan transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Sparkles className="w-5 h-5 fill-slate-950" />
            <span>Open Detection Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => onExploreSample('healthcare-record')}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-medium text-sm sm:text-base text-slate-300 bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/40 transition-all"
          >
            <Terminal className="w-4 h-4 text-purple-400" />
            <span>Try Synthetic Sample</span>
          </button>
        </div>

        {/* Trust Badges */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Zero Data Retention</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>Hybrid Gemini AI Engine</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-purple-400" />
            <span>Selective Non-Destructive Masking</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
            <span>Instant Local Fallback</span>
          </div>
        </div>

        {/* Interactive Live Demo Preview Card */}
        <div className="mt-16 max-w-3xl mx-auto rounded-2xl bg-slate-900/70 border border-slate-800/90 shadow-2xl backdrop-blur-xl overflow-hidden text-left">
          {/* Card Header */}
          <div className="px-5 py-3.5 bg-slate-950/80 border-b border-slate-800/90 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500/80"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
              <span className="ml-2 font-mono text-xs text-slate-400">
                Interactive Redaction Preview
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowMaskedPreview(!showMaskedPreview)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono font-medium transition-colors bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                aria-label="Toggle preview view"
              >
                {showMaskedPreview ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-cyan-400" />
                    <span>View Original</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-purple-400" />
                    <span>View Redacted</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-6 font-mono text-xs sm:text-sm text-slate-300 bg-slate-950/50 leading-relaxed overflow-x-auto">
            <pre className="whitespace-pre-wrap font-mono">
              {showMaskedPreview ? maskedSample : rawSample}
            </pre>
          </div>

          {/* Card Footer status */}
          <div className="px-5 py-3 bg-slate-900/90 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
              <span>Detections: 5 sensitive entities (High Exposure Risk)</span>
            </div>
            <button
              onClick={onOpenWorkspace}
              className="text-cyan-400 hover:text-cyan-300 font-semibold inline-flex items-center gap-1 transition-colors"
            >
              Scan your own text <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
