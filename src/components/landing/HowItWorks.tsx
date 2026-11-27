import React from 'react';
import { Upload, Cpu, FileCheck2, ArrowRight } from 'lucide-react';

export const HowItWorks: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  const steps = [
    {
      step: '01',
      icon: <Upload className="w-6 h-6 text-cyan-400" />,
      title: 'Ingest & Pre-Validate',
      description:
        'Paste raw text, load a synthetic scenario, or upload notes. Input is validated using strict Zod schemas with character and size constraints.',
    },
    {
      step: '02',
      icon: <Cpu className="w-6 h-6 text-purple-400" />,
      title: 'Dual-Engine Contextual Analysis',
      description:
        'Deterministic algorithms verify checksums (Luhn, SSN structure), while Google Gemini AI evaluates surrounding conversational context and entity relationships.',
    },
    {
      step: '03',
      icon: <FileCheck2 className="w-6 h-6 text-emerald-400" />,
      title: 'Inspect, Mask & Safely Share',
      description:
        'Inspect the entity breakdown, toggle selective masking, preview the side-by-side diff, and copy or download the sanitized document ready for safe transmission.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-xs font-mono text-cyan-300 mb-4">
            <span>END-TO-END PIPELINE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            How PrivacyGuard AI Operates
          </h2>
          <p className="mt-4 text-slate-400 text-base leading-relaxed">
            A three-step defense-in-depth model that combines algorithmic determinism with LLM intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((item, idx) => (
            <div
              key={idx}
              className="relative p-6 rounded-2xl bg-slate-900/60 border border-slate-800/90 backdrop-blur-md"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80">
                  {item.icon}
                </div>
                <span className="font-mono text-2xl font-bold text-slate-700">
                  {item.step}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button
            onClick={onGetStarted}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-sm text-slate-950 bg-cyan-400 hover:bg-cyan-300 shadow-cyber-cyan transition-all"
          >
            <span>Start Redacting Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
