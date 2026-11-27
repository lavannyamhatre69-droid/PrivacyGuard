import React, { createContext, useContext, useState, useEffect } from 'react';
import { SessionActivityEntry, SessionStatistics } from '../types/session';
import { RiskLevel } from '../types/detection';

interface SessionContextType {
  stats: SessionStatistics;
  recordAnalysis: (
    documentType: string,
    characterCount: number,
    entityCount: number,
    riskLevel: RiskLevel,
    riskScore: number,
    modeUsed: 'gemini-hybrid' | 'local-rule-engine' | 'local-fallback'
  ) => void;
  recordProtectedExport: () => void;
  clearSessionStats: () => void;
}

const defaultStats: SessionStatistics = {
  documentsAnalyzed: 0,
  totalEntitiesDetected: 0,
  protectedDocuments: 0,
  averageRiskScore: 0,
  categoryCounts: {},
  activityLog: [],
};

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<SessionStatistics>(() => {
    try {
      const saved = sessionStorage.getItem('privacyguard_session_stats');
      return saved ? JSON.parse(saved) : defaultStats;
    } catch {
      return defaultStats;
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('privacyguard_session_stats', JSON.stringify(stats));
    } catch (e) {
      console.warn('Could not persist session stats:', e);
    }
  }, [stats]);

  const recordAnalysis = (
    documentType: string,
    characterCount: number,
    entityCount: number,
    riskLevel: RiskLevel,
    riskScore: number,
    modeUsed: 'gemini-hybrid' | 'local-rule-engine' | 'local-fallback'
  ) => {
    setStats((prev) => {
      const newAnalyzed = prev.documentsAnalyzed + 1;
      const newTotalEntities = prev.totalEntitiesDetected + entityCount;
      const newAverageScore = Math.round(
        (prev.averageRiskScore * prev.documentsAnalyzed + riskScore) / newAnalyzed
      );

      const entry: SessionActivityEntry = {
        id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        documentType: documentType || 'Unspecified Document',
        characterCount,
        entityCount,
        riskLevel,
        riskScore,
        modeUsed,
        actionTaken: 'analyzed',
      };

      // Keep only recent 20 activity records, with NO sensitive content stored
      const newActivityLog = [entry, ...prev.activityLog].slice(0, 20);

      return {
        ...prev,
        documentsAnalyzed: newAnalyzed,
        totalEntitiesDetected: newTotalEntities,
        averageRiskScore: newAverageScore,
        activityLog: newActivityLog,
      };
    });
  };

  const recordProtectedExport = () => {
    setStats((prev) => ({
      ...prev,
      protectedDocuments: prev.protectedDocuments + 1,
    }));
  };

  const clearSessionStats = () => {
    setStats(defaultStats);
    try {
      sessionStorage.removeItem('privacyguard_session_stats');
    } catch {}
  };

  return (
    <SessionContext.Provider
      value={{
        stats,
        recordAnalysis,
        recordProtectedExport,
        clearSessionStats,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
};

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
