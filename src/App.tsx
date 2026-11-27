import { useState } from 'react';
import { SessionProvider } from './context/SessionContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { HeroSection } from './components/landing/HeroSection';
import { FeaturesSection } from './components/landing/FeaturesSection';
import { HowItWorks } from './components/landing/HowItWorks';
import { SecurityNotice } from './components/landing/SecurityNotice';
import { WorkspaceView } from './components/workspace/WorkspaceView';
import { DashboardView } from './components/dashboard/DashboardView';
import { SecurityAuditView } from './components/audit/SecurityAuditView';

export function App() {
  const [currentTab, setCurrentTab] = useState<'landing' | 'workspace' | 'dashboard' | 'security'>('landing');
  const [activeSampleId, setActiveSampleId] = useState<string | undefined>(undefined);

  const handleOpenWorkspace = () => {
    setActiveSampleId(undefined);
    setCurrentTab('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreSample = (sampleId: string) => {
    setActiveSampleId(sampleId);
    setCurrentTab('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToSecurity = () => {
    setCurrentTab('security');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <SessionProvider>
      <div className="min-h-screen flex flex-col bg-[#070b14] text-slate-100">
        {/* Navigation Bar */}
        <Navbar currentTab={currentTab} onSelectTab={(tab) => {
          if (tab === 'workspace') setActiveSampleId(undefined);
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }} />

        {/* Main Content Area */}
        <main className="flex-1">
          {currentTab === 'landing' && (
            <>
              <HeroSection
                onOpenWorkspace={handleOpenWorkspace}
                onExploreSample={handleExploreSample}
              />
              <FeaturesSection />
              <HowItWorks onGetStarted={handleOpenWorkspace} />
              <SecurityNotice onNavigateToAudit={handleNavigateToSecurity} />
            </>
          )}

          {currentTab === 'workspace' && (
            <WorkspaceView initialSampleId={activeSampleId} />
          )}

          {currentTab === 'dashboard' && (
            <DashboardView
              onOpenWorkspace={handleOpenWorkspace}
              onLoadSample={handleExploreSample}
            />
          )}

          {currentTab === 'security' && (
            <SecurityAuditView onLaunchWorkspace={handleOpenWorkspace} />
          )}
        </main>

        {/* Global Footer */}
        <Footer onNavigateToSecurity={handleNavigateToSecurity} />
      </div>
    </SessionProvider>
  );
}

export default App;
