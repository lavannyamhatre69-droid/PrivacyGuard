import React from 'react';
import { Cpu, ShieldCheck, Sliders, Lock, Zap, FileSpreadsheet } from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: <Cpu className="w-6 h-6 text-cyan-400" />,
      title: 'Hybrid Dual-Engine Detection',
      description:
        'Combines deterministic algorithmic pattern matching (RFC regex, Luhn card checks, SSN rules) with Google Gemini AI for contextual reasoning and unstructured name identification.',
      border: 'hover:border-cyan-500/50',
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-purple-400" />,
      title: '10+ Sensitive PII Categories',
      description:
        'Detects Person Names, Email Addresses, Phone Numbers, Physical Addresses, SSN / National IDs, Payment Cards, Dates of Birth, API Keys, Passwords, and Clinical Medical Records.',
      border: 'hover:border-purple-500/50',
    },
    {
      icon: <Sliders className="w-6 h-6 text-emerald-400" />,
      title: 'Selective, Non-Destructive Masking',
      description:
        'Review individual findings in an interactive inspector table. Toggle masking on or off for specific items, customize replacement tokens, and keep the original text intact.',
      border: 'hover:border-emerald-500/50',
    },
    {
      icon: <Lock className="w-6 h-6 text-pink-400" />,
      title: 'Zero-Retention Architecture',
      description:
        'Processed entirely in-memory with zero persistent database storage and zero sensitive data logging. Session history tracks only privacy-preserving metrics and counts.',
      border: 'hover:border-pink-500/50',
    },
    {
      icon: <Zap className="w-6 h-6 text-amber-400" />,
      title: 'Resilient Local Offline Fallback',
      description:
        'If external AI services are unreachable or when operating in Local Shield mode, the system seamlessly uses an in-browser deterministic engine without dropping execution.',
      border: 'hover:border-amber-500/50',
    },
    {
      icon: <FileSpreadsheet className="w-6 h-6 text-blue-400" />,
      title: 'Multi-Style Sanitization & Export',
      description:
        'Choose between Label Tokens ([PERSON], [EMAIL]), Blackout Blocks (████), Asterisks (***), or Synthetic Placeholders. Export sanitized text via one-click copy or .txt download.',
      border: 'hover:border-blue-500/50',
    },
  ];

  return (
    <section id="features" className="py-20 bg-slate-950/40 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-purple-500/10 border border-purple-500/30 text-xs font-mono text-purple-300 mb-4">
            <span>ENTERPRISE PRIVACY CAPABILITIES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Built for High-Assurance Data Sanitization
          </h2>
          <p className="mt-4 text-slate-400 text-base leading-relaxed">
            Protect confidential assets across customer support threads, developer logs, executive resumes, and AI prompt engineering workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 ${feature.border}`}
            >
              <div className="p-3 w-fit rounded-xl bg-slate-800/80 border border-slate-700/80 mb-5">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
