import React from 'react';
import { RiskAssessment } from '../../types/detection';
import { RiskBadge } from '../common/Badge';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface RiskAssessmentCardProps {
  assessment: RiskAssessment;
}

export const RiskAssessmentCard: React.FC<RiskAssessmentCardProps> = ({ assessment }) => {
  const getScoreColor = (score: number) => {
    if (score >= 65) return 'text-rose-400';
    if (score >= 25) return 'text-amber-400';
    return 'text-emerald-400';
  };

  const getMeterGradient = (score: number) => {
    if (score >= 65) return 'bg-gradient-to-r from-amber-500 via-rose-500 to-rose-600';
    if (score >= 25) return 'bg-gradient-to-r from-emerald-500 via-amber-400 to-amber-500';
    return 'bg-gradient-to-r from-emerald-400 to-emerald-500';
  };

  return (
    <div className="rounded-2xl bg-slate-900/60 border border-slate-800/90 backdrop-blur-md p-6 space-y-6">
      {/* Top Banner: Score Gauge and Level */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Automated Privacy Risk Index
            </span>
          </div>
          <div className="flex items-baseline gap-3 mt-1">
            <span className={`text-4xl font-extrabold font-mono tracking-tight ${getScoreColor(assessment.score)}`}>
              {assessment.score}
            </span>
            <span className="text-slate-400 text-sm font-mono">/ 100</span>
            <RiskBadge level={assessment.level} />
          </div>
        </div>

        {/* Total Entities Summary Pill */}
        <div className="flex items-center gap-3 bg-slate-950/70 px-4 py-2 rounded-xl border border-slate-800">
          <div className="text-right">
            <div className="text-xs font-mono text-slate-400">Total Detections</div>
            <div className="text-lg font-bold text-white font-mono">{assessment.totalEntities} items</div>
          </div>
        </div>
      </div>

      {/* Visual Risk Gauge Bar */}
      <div>
        <div className="flex justify-between text-xs font-mono text-slate-400 mb-1.5">
          <span>0 (Low Exposure)</span>
          <span>50 (Moderate)</span>
          <span>100 (Critical Exposure)</span>
        </div>
        <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-700 ${getMeterGradient(assessment.score)}`}
            style={{ width: `${Math.max(assessment.score, 4)}%` }}
          />
        </div>
      </div>

      {/* Grid: Primary Reasons & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Primary Reasons */}
        <div className="space-y-3">
          <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Risk Drivers & Findings</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-300 font-sans">
            {assessment.primaryReasons.map((reason, idx) => (
              <li key={idx} className="flex items-start gap-2 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
                <span className="text-amber-400 font-bold mt-0.5">•</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommendations */}
        <div className="space-y-3">
          <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
            <span>Remediation Steps</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-300 font-sans">
            {assessment.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
                <span className="text-cyan-400 font-bold mt-0.5">✓</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Legal & Regulatory Disclaimer */}
      <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 leading-relaxed font-mono flex items-start gap-2">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <span>
          <strong>Disclaimer:</strong> {assessment.disclaimer}
        </span>
      </div>
    </div>
  );
};
