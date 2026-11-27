import React, { useState } from 'react';
import { DetectedEntity } from '../../types/detection';
import { Copy, Check, Download, Split, FileText } from 'lucide-react';

interface SideBySideViewProps {
  originalText: string;
  maskedText: string;
  entities: DetectedEntity[];
  onExportDownload: () => void;
  onCopyProtectedText: () => void;
  isCopied: boolean;
}

export const SideBySideView: React.FC<SideBySideViewProps> = ({
  originalText,
  maskedText,
  entities,
  onExportDownload,
  onCopyProtectedText,
  isCopied,
}) => {
  const [activeTab, setActiveTab] = useState<'side-by-side' | 'masked-only'>('side-by-side');

  // Render original text with highlighted entity spans
  const renderHighlightedOriginal = () => {
    if (!originalText || entities.length === 0) {
      return <span>{originalText}</span>;
    }

    const elements: React.ReactNode[] = [];
    let lastIndex = 0;

    // Filter active entities sorted by start index
    const sorted = [...entities].sort((a, b) => a.start - b.start);

    sorted.forEach((entity, i) => {
      if (entity.start < lastIndex || entity.start >= originalText.length) {
        return; // Skip overlapping spans in preview
      }

      // Add preceding plain text
      if (entity.start > lastIndex) {
        elements.push(
          <span key={`plain-${i}`}>
            {originalText.substring(lastIndex, entity.start)}
          </span>
        );
      }

      // Add highlighted entity span
      elements.push(
        <mark
          key={`entity-${entity.id}`}
          className={`px-1 rounded font-semibold transition-all ${
            entity.selectedForMasking
              ? 'bg-rose-500/30 text-rose-200 border border-rose-500/50'
              : 'bg-slate-700/50 text-slate-300 border border-slate-600 line-through opacity-70'
          }`}
          title={`${entity.category}: ${entity.explanation}`}
        >
          {originalText.substring(entity.start, entity.end)}
        </mark>
      );

      lastIndex = entity.end;
    });

    // Add trailing text
    if (lastIndex < originalText.length) {
      elements.push(
        <span key="plain-tail">
          {originalText.substring(lastIndex)}
        </span>
      );
    }

    return elements;
  };

  return (
    <div className="rounded-2xl bg-slate-900/60 border border-slate-800/90 backdrop-blur-md overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 bg-slate-950/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('side-by-side')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors ${
              activeTab === 'side-by-side'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Split className="w-3.5 h-3.5" />
            <span>Side-by-Side Comparison</span>
          </button>
          <button
            onClick={() => setActiveTab('masked-only')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors ${
              activeTab === 'masked-only'
                ? 'bg-slate-800 text-cyan-300 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Protected Text View</span>
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onCopyProtectedText}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 transition-all shadow-cyber-cyan"
            aria-label="Copy protected sanitized text"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Protected</span>
              </>
            )}
          </button>

          <button
            onClick={onExportDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Download sanitized text as .txt file"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .txt</span>
          </button>
        </div>
      </div>

      {/* Diff / Split View Grid */}
      <div className={`grid ${activeTab === 'side-by-side' ? 'grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800' : 'grid-cols-1'}`}>
        {/* Original Highlighted Pane */}
        {activeTab === 'side-by-side' && (
          <div className="p-5 font-mono text-xs sm:text-sm text-slate-300 bg-slate-950/40 flex flex-col">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800/80 text-xs font-mono text-slate-400">
              <span className="font-semibold text-rose-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                ORIGINAL TEXT (EXPOSURE HIGHLIGHTS)
              </span>
              <span>{originalText.length} chars</span>
            </div>
            <pre className="whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto select-text flex-1">
              {renderHighlightedOriginal()}
            </pre>
          </div>
        )}

        {/* Protected Sanitized Pane */}
        <div className="p-5 font-mono text-xs sm:text-sm text-emerald-300 bg-slate-950/60 flex flex-col">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800/80 text-xs font-mono text-slate-400">
            <span className="font-semibold text-cyan-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              PROTECTED / SANITIZED TEXT
            </span>
            <span>{maskedText.length} chars</span>
          </div>
          <pre className="whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto select-text text-slate-200 flex-1">
            {maskedText}
          </pre>
        </div>
      </div>
    </div>
  );
};
