import React from 'react';
import { DetectedEntity } from '../../types/detection';
import { CategoryBadge } from '../common/Badge';
import { CheckSquare, Square, Sparkles, Cpu, Sliders } from 'lucide-react';

interface EntityInspectorProps {
  entities: DetectedEntity[];
  onToggleEntityMask: (id: string) => void;
  onUpdateReplacementToken: (id: string, token: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

export const EntityInspector: React.FC<EntityInspectorProps> = ({
  entities,
  onToggleEntityMask,
  onUpdateReplacementToken,
  onSelectAll,
  onDeselectAll,
}) => {
  const maskedCount = entities.filter((e) => e.selectedForMasking).length;

  return (
    <div className="rounded-2xl bg-slate-900/60 border border-slate-800/90 backdrop-blur-md overflow-hidden">
      {/* Header and bulk controls */}
      <div className="p-4 sm:p-5 bg-slate-950/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white tracking-tight uppercase font-mono">
              Entity Inspector & Selective Masking
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {maskedCount} of {entities.length} items currently marked for redaction
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            onClick={onSelectAll}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            Select All
          </button>
          <button
            onClick={onDeselectAll}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            Deselect All
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/40">
              <th className="py-3 px-4 w-10 text-center">MASK</th>
              <th className="py-3 px-4">CATEGORY</th>
              <th className="py-3 px-4">DETECTED VALUE</th>
              <th className="py-3 px-4">REPLACEMENT TOKEN</th>
              <th className="py-3 px-4">ENGINE</th>
              <th className="py-3 px-4">CONTEXTUAL REASON</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {entities.map((entity) => (
              <tr
                key={entity.id}
                className={`transition-colors ${
                  entity.selectedForMasking
                    ? 'hover:bg-slate-800/30'
                    : 'opacity-50 hover:opacity-75 bg-slate-950/20'
                }`}
              >
                {/* Checkbox */}
                <td className="py-3 px-4 text-center">
                  <button
                    onClick={() => onToggleEntityMask(entity.id)}
                    className="text-cyan-400 hover:text-cyan-300 transition-colors focus:outline-none focus:ring-1 focus:ring-cyan-400 rounded"
                    aria-label={`Toggle masking for ${entity.value}`}
                  >
                    {entity.selectedForMasking ? (
                      <CheckSquare className="w-4 h-4 fill-cyan-400/20" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500" />
                    )}
                  </button>
                </td>

                {/* Category Badge */}
                <td className="py-3 px-4 whitespace-nowrap">
                  <CategoryBadge category={entity.category} size="sm" />
                </td>

                {/* Detected Value */}
                <td className="py-3 px-4 font-semibold text-slate-100 whitespace-nowrap">
                  <span className="px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700 text-cyan-300">
                    {entity.value}
                  </span>
                </td>

                {/* Replacement Token (editable) */}
                <td className="py-3 px-4 whitespace-nowrap">
                  <input
                    type="text"
                    value={entity.replacementToken}
                    onChange={(e) => onUpdateReplacementToken(entity.id, e.target.value)}
                    className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-slate-200 text-xs font-mono focus:border-cyan-400 focus:outline-none w-36"
                    disabled={!entity.selectedForMasking}
                  />
                </td>

                {/* Source Badge */}
                <td className="py-3 px-4 whitespace-nowrap">
                  {entity.source === 'gemini_ai' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/30">
                      <Sparkles className="w-3 h-3 text-purple-400" />
                      Gemini AI
                    </span>
                  ) : entity.source === 'hybrid' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30">
                      <Sparkles className="w-3 h-3 text-cyan-400" />
                      Dual Engine
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                      <Cpu className="w-3 h-3 text-emerald-400" />
                      Rule Engine
                    </span>
                  )}
                </td>

                {/* Explanation */}
                <td className="py-3 px-4 text-xs font-sans text-slate-400 max-w-xs">
                  {entity.explanation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
