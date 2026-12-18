import { useEffect, useRef, useState } from 'react';
import {
  routeQuery,
  type AgentResponse,
  type AuditLedgerEntry,
  type PendingApproval,
} from './agent/router';
import { AgentConsole } from './components/AgentConsole';
import { CommandPalette } from './components/CommandPalette';
import { ContactFooter } from './components/ContactFooter';
import {
  CrawlerBackdrop,
  type CrawlerMode,
  type HudTheme,
} from './components/CrawlerBackdrop';
import { CrawlerMatrix } from './components/CrawlerMatrix';
import { ExperienceAndCredentials } from './components/ExperienceAndCredentials';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PrintableResume } from './components/PrintableResume';
import { ProjectsSection } from './components/ProjectsSection';

const INITIAL_RESPONSE = routeQuery('Give me an engineering summary of Lovekush');
const THEMES: HudTheme[] = ['cyber', 'matrix', 'quantum'];
const CRAWLER_MODES: CrawlerMode[] = ['cruise', 'overdrive', 'stealth'];

export function App() {
  const [activeResponse, setActiveResponse] = useState<AgentResponse>(INITIAL_RESPONSE);
  const [auditLedger, setAuditLedger] = useState<AuditLedgerEntry[]>([
    INITIAL_RESPONSE.auditEntry,
  ]);
  const [hudTheme, setHudTheme] = useState<HudTheme>('cyber');
  const [crawlerMode, setCrawlerMode] = useState<CrawlerMode>('cruise');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [telemetryPulse, setTelemetryPulse] = useState(0);
  const consoleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleQuery = (query: string) => {
    const response = routeQuery(query);
    setActiveResponse(response);
    setAuditLedger((prev) => [response.auditEntry, ...prev]);
    setTelemetryPulse((n) => n + 1);

    const el = document.getElementById('agent-console');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleApplyCustomResponse = (response: AgentResponse) => {
    setActiveResponse(response);
    setAuditLedger((prev) => [response.auditEntry, ...prev]);
    setTelemetryPulse((n) => n + 1);
  };

  const handleLogAuditEntry = (entry: AuditLedgerEntry) => {
    setAuditLedger((prev) => [entry, ...prev]);
  };

  const handleResolveApproval = (
    responseId: string,
    approval: PendingApproval,
    decision: 'approved' | 'denied'
  ) => {
    setActiveResponse((prev) => {
      if (prev.id !== responseId || !prev.pendingApproval) return prev;
      return {
        ...prev,
        pendingApproval: {
          ...prev.pendingApproval,
          status: decision,
        },
        trace: prev.trace.map((step) =>
          step.stage === 'Approval'
            ? {
                ...step,
                status: decision === 'approved' ? 'executed' : 'blocked',
                detail:
                  decision === 'approved'
                    ? `User approved and executed "${approval.title}".`
                    : `User denied "${approval.title}".`,
              }
            : step
        ),
      };
    });

    setAuditLedger((prev) => [
      {
        id: `aud_${Math.random().toString(36).slice(2, 8)}`,
        timestamp: new Date().toISOString(),
        intent: 'contact_action',
        connectorsRead: ['profile.contact'],
        gateDecision: decision === 'approved' ? 'APPROVED' : 'DENIED',
        summary: `${decision === 'approved' ? 'Approved' : 'Denied'}: ${approval.title}`,
      },
      ...prev,
    ]);
  };

  const focusAgentConsole = () => {
    const el = document.getElementById('agent-console');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => consoleInputRef.current?.focus(), 350);
  };

  const cycleTheme = () => {
    setHudTheme((prev) => THEMES[(THEMES.indexOf(prev) + 1) % THEMES.length]);
  };

  const cycleCrawlerMode = () => {
    setCrawlerMode(
      (prev) => CRAWLER_MODES[(CRAWLER_MODES.indexOf(prev) + 1) % CRAWLER_MODES.length]
    );
  };

  return (
    <div
      data-hud-theme={hudTheme}
      className="relative min-h-screen bg-[#04070D] bg-tech-grid text-slate-100 print:min-h-0 print:bg-white print:bg-none print:text-black"
    >
      <div className="print:hidden">
        <CrawlerBackdrop
          mode={crawlerMode}
          theme={hudTheme}
          telemetryPulse={telemetryPulse}
        />
        <div className="pointer-events-none fixed inset-0 z-0 hud-scanlines" />
        <div className="relative z-10">
          <Navbar
            auditCount={auditLedger.length}
            hudTheme={hudTheme}
            crawlerMode={crawlerMode}
            onCycleTheme={cycleTheme}
            onCycleCrawlerMode={cycleCrawlerMode}
            onOpenPalette={() => setPaletteOpen(true)}
            onFocusAgent={focusAgentConsole}
          />
          <main>
            <HeroSection
              onAskPrompt={handleQuery}
              onOpenPalette={() => setPaletteOpen(true)}
            />
            <ProjectsSection onAskPrompt={handleQuery} />
            <AgentConsole
              activeResponse={activeResponse}
              auditLedger={auditLedger}
              onSubmitQuery={handleQuery}
              onApplyCustomResponse={handleApplyCustomResponse}
              onLogAuditEntry={handleLogAuditEntry}
              onTelemetryPulse={() => setTelemetryPulse((n) => n + 1)}
              onResolveApproval={handleResolveApproval}
              inputRef={consoleInputRef}
            />
            <CrawlerMatrix
              auditLedger={auditLedger}
              onAskPrompt={handleQuery}
              onTelemetryPulse={() => setTelemetryPulse((n) => n + 1)}
            />
            <ExperienceAndCredentials onAskPrompt={handleQuery} />
          </main>
          <ContactFooter
            onTriggerGatedContact={() => handleQuery('Draft an email to contact Lovekush')}
          />
        </div>

        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onAskPrompt={handleQuery}
          onChangeTheme={setHudTheme}
          onChangeCrawlerMode={setCrawlerMode}
        />
      </div>

      <PrintableResume />
    </div>
  );
}

export default App;
