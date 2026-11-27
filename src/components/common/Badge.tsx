import React from 'react';
import { PIICategory, RiskLevel } from '../../types/detection';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface CategoryBadgeProps {
  category: PIICategory;
  size?: 'sm' | 'md';
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({ category, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  switch (category) {
    case 'CREDENTIAL_SECRET':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-rose-500/15 text-rose-300 border border-rose-500/30 ${sizeClasses}`}>
          Secret / Token
        </span>
      );
    case 'FINANCIAL_IDENTIFIER':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 ${sizeClasses}`}>
          Financial / Card
        </span>
      );
    case 'GOVERNMENT_ID':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/30 ${sizeClasses}`}>
          Govt ID / SSN
        </span>
      );
    case 'MEDICAL_HEALTH':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-pink-500/15 text-pink-300 border border-pink-500/30 ${sizeClasses}`}>
          Medical Data
        </span>
      );
    case 'PHONE_NUMBER':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-blue-500/15 text-blue-300 border border-blue-500/30 ${sizeClasses}`}>
          Phone Number
        </span>
      );
    case 'EMAIL_ADDRESS':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 ${sizeClasses}`}>
          Email Address
        </span>
      );
    case 'PERSON_NAME':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-teal-500/15 text-teal-300 border border-teal-500/30 ${sizeClasses}`}>
          Person Name
        </span>
      );
    case 'PHYSICAL_ADDRESS':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 ${sizeClasses}`}>
          Physical Address
        </span>
      );
    case 'DATE_OF_BIRTH':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 ${sizeClasses}`}>
          Date of Birth
        </span>
      );
    case 'IP_ADDRESS':
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 ${sizeClasses}`}>
          IP Address
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center font-mono font-medium rounded-md bg-slate-500/15 text-slate-300 border border-slate-500/30 ${sizeClasses}`}>
          Sensitive Data
        </span>
      );
  }
};

interface RiskBadgeProps {
  level: RiskLevel;
  score?: number;
  showIcon?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, score, showIcon = true }) => {
  if (level === 'HIGH') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/40">
        {showIcon && <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />}
        <span>HIGH RISK</span>
        {score !== undefined && <span className="font-mono text-[11px] opacity-80">({score}/100)</span>}
      </span>
    );
  }
  if (level === 'MEDIUM') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
        {showIcon && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
        <span>MEDIUM RISK</span>
        {score !== undefined && <span className="font-mono text-[11px] opacity-80">({score}/100)</span>}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
      {showIcon && <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />}
      <span>LOW RISK</span>
      {score !== undefined && <span className="font-mono text-[11px] opacity-80">({score}/100)</span>}
    </span>
  );
};
