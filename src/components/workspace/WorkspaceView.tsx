import React, { useState, useEffect } from 'react';
import { MaskingStyle, AnalysisResponse } from '../../types/detection';
import { SYNTHETIC_SAMPLES } from '../../lib/synthetic/samples';
import { analyzeText } from '../../services/analyzerService';
import { applyMasking } from '../../lib/detection/masking';
import { calculateRiskAssessment } from '../../lib/detection/risk';
import { useSession } from '../../context/SessionContext';
import { SideBySideView } from './SideBySideView';
import { EntityInspector } from './EntityInspector';
import { RiskAssessmentCard } from './RiskAssessmentCard';
import {
  Sparkles,
  Cpu,
  Trash2,
  ClipboardPaste,
  ShieldAlert,
  Sliders,
  Download,
  AlertCircle,
  RefreshCw,
  Split,
} from 'lucide-react';

interface WorkspaceViewProps {
  initialSampleId?: string;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({ initialSampleId }) => {
  const { recordAnalysis, recordProtectedExport } = useSession();

  // Input state
  const [inputText, setInputText] = useState('');
  const [analysisMode, setAnalysisMode] = useState<'hybrid' | 'local'>('hybrid');
  const [maskStyle, setMaskStyle] = useState<MaskingStyle>('token');
  const [selectedSample, setSelectedSample] = useState<string>('');

  // Results state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [activeResultsTab, setActiveResultsTab] = useState<'preview' | 'entities' | 'risk'>('preview');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Load sample if initialSampleId passed
  useEffect(() => {
    if (initialSampleId) {
      const sample = SYNTHETIC_SAMPLES.find((s) => s.id === initialSampleId);
      if (sample) {
        setInputText(sample.content);
        setSelectedSample(sample.id);
      }
    }
  }, [initialSampleId]);

  // Load chosen synthetic sample
  const handleSelectSample = (sampleId: string) => {
    setSelectedSample(sampleId);
    if (!sampleId) return;
    const sample = SYNTHETIC_SAMPLES.find((s) => s.id === sampleId);
    if (sample) {
      setInputText(sample.content);
      setErrorMessage(null);
    }
  };

  // Paste from clipboard
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
        setErrorMessage(null);
      }
    } catch {
      setErrorMessage('Clipboard access denied. Please paste text directly into the area.');
    }
  };

  // Clear workspace
  const handleClear = () => {
    setInputText('');
    setAnalysisResult(null);
    setErrorMessage(null);
    setSelectedSample('');
  };

  // Perform Analysis
  const handleAnalyze = async () => {
    if (!inputText.trim()) {
      setErrorMessage('Please enter or paste text to analyze.');
      return;
    }

    if (inputText.length > 50000) {
      setErrorMessage('Input exceeds maximum allowed size (50,000 characters).');
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const result = await analyzeText({
        text: inputText,
        mode: analysisMode,
        maskFormat: maskStyle,
      });

      setAnalysisResult(result);

      // Record in session context
      const sampleDoc = SYNTHETIC_SAMPLES.find((s) => s.id === selectedSample);
      const docLabel = sampleDoc ? sampleDoc.title : 'Custom Text Document';

      recordAnalysis(
        docLabel,
        result.textStats.characters,
        result.entities.length,
        result.riskAssessment.level,
        result.riskAssessment.score,
        result.engineUsed
      );
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during text analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Recalculate masked text whenever maskStyle changes
  const handleMaskStyleChange = (newStyle: MaskingStyle) => {
    setMaskStyle(newStyle);
    if (analysisResult) {
      const newMasked = applyMasking(inputText, analysisResult.entities, newStyle);
      setAnalysisResult({
        ...analysisResult,
        maskedText: newMasked,
      });
    }
  };

  // Toggle individual entity masking
  const handleToggleEntityMask = (entityId: string) => {
    if (!analysisResult) return;

    const updatedEntities = analysisResult.entities.map((e) =>
      e.id === entityId ? { ...e, selectedForMasking: !e.selectedForMasking } : e
    );

    const newMasked = applyMasking(inputText, updatedEntities, maskStyle);
    const newRisk = calculateRiskAssessment(updatedEntities.filter((e) => e.selectedForMasking));

    setAnalysisResult({
      ...analysisResult,
      entities: updatedEntities,
      maskedText: newMasked,
      riskAssessment: newRisk,
    });
  };

  // Update custom replacement token for an entity
  const handleUpdateReplacementToken = (entityId: string, token: string) => {
    if (!analysisResult) return;

    const updatedEntities = analysisResult.entities.map((e) =>
      e.id === entityId ? { ...e, replacementToken: token } : e
    );

    const customMap: Record<string, string> = {};
    updatedEntities.forEach((e) => {
      customMap[e.id] = e.replacementToken;
    });

    const newMasked = applyMasking(inputText, updatedEntities, maskStyle, customMap);

    setAnalysisResult({
      ...analysisResult,
      entities: updatedEntities,
      maskedText: newMasked,
    });
  };

  // Select all entities for masking
  const handleSelectAll = () => {
    if (!analysisResult) return;
    const updated = analysisResult.entities.map((e) => ({ ...e, selectedForMasking: true }));
    const newMasked = applyMasking(inputText, updated, maskStyle);
    setAnalysisResult({ ...analysisResult, entities: updated, maskedText: newMasked });
  };

  // Deselect all entities
  const handleDeselectAll = () => {
    if (!analysisResult) return;
    const updated = analysisResult.entities.map((e) => ({ ...e, selectedForMasking: false }));
    const newMasked = applyMasking(inputText, updated, maskStyle);
    setAnalysisResult({ ...analysisResult, entities: updated, maskedText: newMasked });
  };

  // Copy protected text
  const handleCopyProtected = async () => {
    if (!analysisResult?.maskedText) return;
    try {
      await navigator.clipboard.writeText(analysisResult.maskedText);
      setIsCopied(true);
      recordProtectedExport();
      setTimeout(() => setIsCopied(false), 2500);
    } catch {
      setErrorMessage('Could not copy to clipboard.');
    }
  };

  // Download protected text as .txt
  const handleDownloadProtected = () => {
    if (!analysisResult?.maskedText) return;
    const blob = new Blob([analysisResult.maskedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `privacyguard_sanitized_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    recordProtectedExport();
  };

  // Download audit summary as JSON (no raw text!)
  const handleDownloadAuditReport = () => {
    if (!analysisResult) return;
    const auditData = {
      auditTimestamp: new Date().toISOString(),
      engineUsed: analysisResult.engineUsed,
      processingTimeMs: analysisResult.processingTimeMs,
      textMetrics: analysisResult.textStats,
      riskAssessment: analysisResult.riskAssessment,
      entitiesDetectedSummary: analysisResult.entities.map((e) => ({
        category: e.category,
        confidence: e.confidence,
        masked: e.selectedForMasking,
        source: e.source,
      })),
      disclaimer: analysisResult.riskAssessment.disclaimer,
    };

    const blob = new Blob([JSON.stringify(auditData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `privacyguard_audit_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const charCount = inputText.length;
  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const lineCount = inputText ? inputText.split(/\r\n|\r|\n/).length : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400"></span>
            <span className="font-mono text-xs text-cyan-400 uppercase tracking-wider font-semibold">
              PII Detection & Redaction Workspace
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            Data Minimization Studio
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Input sensitive content to identify PII, configure redaction tokens, and inspect threat exposure.
          </p>
        </div>

        {/* Engine status indicator */}
        <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono">
          {analysisMode === 'hybrid' ? (
            <>
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-slate-300">Engine:</span>
              <span className="text-cyan-300 font-semibold">Dual Gemini AI + Rules</span>
            </>
          ) : (
            <>
              <Cpu className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-300">Engine:</span>
              <span className="text-emerald-300 font-semibold">Local Offline Rules</span>
            </>
          )}
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-rose-400 hover:text-rose-200"
          >
            ✕
          </button>
        </div>
      )}

      {/* Input Panel Card */}
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800/90 backdrop-blur-md overflow-hidden">
        {/* Controls Bar */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Preset Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="sample-select" className="text-slate-400 font-mono">
              Load Sample:
            </label>
            <select
              id="sample-select"
              value={selectedSample}
              onChange={(e) => handleSelectSample(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-cyan-400 focus:outline-none"
            >
              <option value="">-- Choose Synthetic Scenario --</option>
              {SYNTHETIC_SAMPLES.map((sample) => (
                <option key={sample.id} value={sample.id}>
                  {sample.title} ({sample.category})
                </option>
              ))}
            </select>
          </div>

          {/* Mode & Mask Style selectors */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Engine Mode */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 font-mono">
              <button
                type="button"
                onClick={() => setAnalysisMode('hybrid')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                  analysisMode === 'hybrid'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Hybrid AI
              </button>
              <button
                type="button"
                onClick={() => setAnalysisMode('local')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                  analysisMode === 'local'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Local Shield
              </button>
            </div>

            {/* Masking Style */}
            <div className="flex items-center gap-1.5 font-mono">
              <label htmlFor="mask-style" className="text-slate-400">
                Format:
              </label>
              <select
                id="mask-style"
                value={maskStyle}
                onChange={(e) => handleMaskStyleChange(e.target.value as MaskingStyle)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono focus:border-cyan-400 focus:outline-none"
              >
                <option value="token">Labels [PERSON, EMAIL]</option>
                <option value="redacted">Blackout (████)</option>
                <option value="asterisk">Asterisks (***)</option>
                <option value="synthetic">Synthetic Anonymized</option>
              </select>
            </div>

            {/* Quick Input Actions */}
            <button
              onClick={handlePaste}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-mono transition-colors"
              title="Paste from clipboard"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Paste</span>
            </button>

            {inputText && (
              <button
                onClick={handleClear}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-slate-700 hover:border-rose-500/40 font-mono transition-colors"
                title="Clear input text"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Text Area */}
        <div className="p-4 sm:p-5">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type, paste, or select a synthetic sample above to analyze for PII and sensitive data..."
            rows={10}
            className="w-full bg-slate-950/70 border border-slate-800 rounded-xl p-4 font-mono text-xs sm:text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/40 resize-y leading-relaxed"
            aria-label="Text to analyze for sensitive data"
          />
        </div>

        {/* Footer & Submit Action */}
        <div className="px-5 py-3.5 bg-slate-950/90 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span>{charCount} / 50,000 chars</span>
            <span>•</span>
            <span>{wordCount} words</span>
            <span>•</span>
            <span>{lineCount} lines</span>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !inputText.trim()}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-slate-950 transition-all ${
              isAnalyzing || !inputText.trim()
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 shadow-cyber-cyan active:scale-95'
            }`}
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                <span>Scanning Content...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 fill-slate-950" />
                <span>Analyze & Protect Text</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Analysis Results Studio */}
      {analysisResult && (
        <div className="space-y-6 pt-4 animate-in fade-in duration-500">
          {/* Results Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveResultsTab('preview')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                  activeResultsTab === 'preview'
                    ? 'bg-slate-800 text-cyan-300 border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Split className="w-3.5 h-3.5" />
                <span>Comparison Studio</span>
              </button>

              <button
                onClick={() => setActiveResultsTab('entities')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                  activeResultsTab === 'entities'
                    ? 'bg-slate-800 text-cyan-300 border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Entity Inspector ({analysisResult.entities.length})</span>
              </button>

              <button
                onClick={() => setActiveResultsTab('risk')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                  activeResultsTab === 'risk'
                    ? 'bg-slate-800 text-cyan-300 border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Risk Assessment ({analysisResult.riskAssessment.score}/100)</span>
              </button>
            </div>

            {/* Execution Meta & Export Button */}
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-slate-400">
                Processed in {analysisResult.processingTimeMs}ms via {analysisResult.engineUsed}
              </span>

              <button
                onClick={handleDownloadAuditReport}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                title="Download JSON report with detection counts and risk index (zero raw text)"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Audit JSON</span>
              </button>
            </div>
          </div>

          {/* Tab 1: Comparison Studio */}
          {activeResultsTab === 'preview' && (
            <SideBySideView
              originalText={inputText}
              maskedText={analysisResult.maskedText}
              entities={analysisResult.entities}
              onExportDownload={handleDownloadProtected}
              onCopyProtectedText={handleCopyProtected}
              isCopied={isCopied}
            />
          )}

          {/* Tab 2: Entity Inspector Table */}
          {activeResultsTab === 'entities' && (
            <EntityInspector
              entities={analysisResult.entities}
              onToggleEntityMask={handleToggleEntityMask}
              onUpdateReplacementToken={handleUpdateReplacementToken}
              onSelectAll={handleSelectAll}
              onDeselectAll={handleDeselectAll}
            />
          )}

          {/* Tab 3: Risk Assessment Report */}
          {activeResultsTab === 'risk' && (
            <RiskAssessmentCard assessment={analysisResult.riskAssessment} />
          )}
        </div>
      )}
    </div>
  );
};
