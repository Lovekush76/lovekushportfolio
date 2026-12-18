import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Cpu,
  Database,
  Lock,
  Mail,
  Play,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  probeLocalOllama,
  queryLocalOllama,
  sendDirectEmail,
} from '../agent/liveTools';
import {
  checkSafetyGate,
  evaluateRoleFit,
  type AgentResponse,
  type AuditLedgerEntry,
  type PendingApproval,
} from '../agent/router';
import { HudReveal } from './HudReveal';

interface AgentConsoleProps {
  activeResponse: AgentResponse;
  auditLedger: AuditLedgerEntry[];
  onSubmitQuery: (query: string) => void;
  onApplyCustomResponse: (response: AgentResponse) => void;
  onLogAuditEntry: (entry: AuditLedgerEntry) => void;
  onTelemetryPulse: () => void;
  onResolveApproval: (
    responseId: string,
    approval: PendingApproval,
    decision: 'approved' | 'denied'
  ) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

type ConsoleTab = 'console' | 'fit' | 'ledger';

const QUICK_PROMPTS = [
  'Why hire Lovekush Kumar?',
  'Walk me through the Aura AI Assistant architecture',
  'Tell me about Hero Parts Ajeet Auto Centre',
  'What is his Java & Spring Boot experience at TCS?',
  'Evaluate fit for a Java Backend + Python AI role',
  'Show LeetCode, CodeChef & technical skills',
  'Draft an email to contact Lovekush',
  'Test gate: http://169.254.169.254/meta-data',
];

const SAMPLE_JDS = [
  {
    label: 'Java / Spring Boot Backend',
    text: 'Seeking a Java Backend Engineer experienced in Java, Spring Boot, SQL database integration, REST APIs, debugging, testing, and strong DSA fundamentals.',
  },
  {
    label: 'AI & Agentic Systems',
    text: 'Looking for an AI Systems Engineer with Python, FastAPI, React, TypeScript, local LLM orchestration (Ollama), SQLite FTS5/embeddings, tool safety gates, and automated test suites.',
  },
  {
    label: 'Full-Stack Web Developer',
    text: 'Full-Stack Engineer with Angular, React, TypeScript, JavaScript, Spring Boot, JSP, Bootstrap, and SQL experience building end-to-end user and admin workflows.',
  },
  {
    label: 'Backend + QA / Observability',
    text: 'Backend Engineer with Java, Spring Boot, SQL, API validation (Postman), load testing (JMeter, HP LoadRunner), and monitoring (Splunk, Grafana).',
  },
];

export function AgentConsole({
  activeResponse,
  auditLedger,
  onSubmitQuery,
  onApplyCustomResponse,
  onLogAuditEntry,
  onTelemetryPulse,
  onResolveApproval,
  inputRef,
}: AgentConsoleProps) {
  const [tab, setTab] = useState<ConsoleTab>('console');
  const [queryInput, setQueryInput] = useState('');
  const [jdInput, setJdInput] = useState(SAMPLE_JDS[1].text);
  const [approvalFeedback, setApprovalFeedback] = useState<string | null>(null);
  const [copiedScorecard, setCopiedScorecard] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  // Live Local Ollama state
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [ollamaStatus, setOllamaStatus] = useState<string>('Connect Local Ollama');
  const [ollamaBusy, setOllamaBusy] = useState(false);

  // Live Direct Email state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [customSubject, setCustomSubject] = useState(
    'Interview Opportunity for Lovekush Kumar'
  );
  const [customMessage, setCustomMessage] = useState(
    'Hi Lovekush, I reviewed your portfolio (TCS System Engineer, Aura AI Assistant, and Hero Parts systems) and would like to schedule a conversation.'
  );
  const [sendingEmail, setSendingEmail] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Always switch back to Console tab when a new external query arrives (e.g. Schedule Interview, Ask Agent)
  useEffect(() => {
    setTab('console');
    setApprovalFeedback(null);
    setCopiedDraft(false);
    if (activeResponse.intent === 'contact_action') {
      const timer = window.setTimeout(() => {
        nameInputRef.current?.focus();
      }, 420);
      return () => window.clearTimeout(timer);
    }
  }, [activeResponse.id, activeResponse.intent]);

  const fitResult = evaluateRoleFit(jdInput);

  const handleCopyScorecard = async () => {
    const report = [
      `Candidate Fit Report — Lovekush Kumar (${fitResult.scorePercent}% Match)`,
      `Verdict: ${fitResult.verdict}`,
      `Matched Skills: ${fitResult.matchedSkills.join(', ') || 'Core SWE Stack'}`,
      `Evidence:`,
      ...fitResult.evidence.map((ev) => `- ${ev}`),
      `Contact: 77loveraj63@gmail.com | +91-7633962723`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(report);
      setCopiedScorecard(true);
      setTimeout(() => setCopiedScorecard(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleProbeOllama = async () => {
    setOllamaStatus('Probing 127.0.0.1:11434...');
    const res = await probeLocalOllama();
    onTelemetryPulse();
    if (res.available && res.models.length > 0) {
      setOllamaModels(res.models);
      setSelectedModel(res.models[0]);
      setOllamaStatus(`Ollama: ${res.models[0]}`);
    } else {
      setOllamaModels([]);
      setSelectedModel('');
      setOllamaStatus('Ollama Offline (Grounded Mode)');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim()) return;
    const raw = queryInput.trim();
    setTab('console');
    setApprovalFeedback(null);
    setCopiedDraft(false);
    setQueryInput('');

    if (selectedModel) {
      const safety = checkSafetyGate(raw);
      if (!safety.safe) {
        onSubmitQuery(raw);
        return;
      }
      setOllamaBusy(true);
      const llmRes = await queryLocalOllama(raw, selectedModel);
      setOllamaBusy(false);
      onTelemetryPulse();

      if (llmRes.ok) {
        const auditEntry: AuditLedgerEntry = {
          id: `aud_${Math.random().toString(36).slice(2, 8)}`,
          timestamp: new Date().toISOString(),
          intent: 'summary',
          connectorsRead: ['resume.context', `ollama.${selectedModel}`],
          gateDecision: 'ALLOWED',
          summary: `Ollama (${selectedModel}): ${raw.slice(0, 48)}`,
        };
        onApplyCustomResponse({
          id: `resp_${Math.random().toString(36).slice(2, 8)}`,
          query: raw,
          intent: 'summary',
          confidence: 0.96,
          answerTitle: `Local Ollama (${selectedModel}) — Grounded Response`,
          answerBody: llmRes.text,
          bulletHighlights: [
            `Executed locally on ${selectedModel} in ${llmRes.durationMs}ms after clearing Gate-First checks.`,
          ],
          citations: [
            { source: 'ollama.local', label: `Ollama (${selectedModel})` },
            { source: 'resume.grounded', label: 'Verified Resume Context' },
          ],
          trace: [
            {
              id: 'tr-1',
              stage: 'Gate',
              status: 'passed',
              detail: 'Cleared SSRF and prompt-injection checks.',
              durationMs: 2,
            },
            {
              id: 'tr-2',
              stage: 'Connector',
              status: 'executed',
              detail: 'Injected verified resume & project records.',
              durationMs: 3,
            },
            {
              id: 'tr-3',
              stage: 'Synthesis',
              status: 'executed',
              detail: `Generated live answer via local ${selectedModel}.`,
              durationMs: llmRes.durationMs,
            },
          ],
          connectorsRead: ['resume.context', `ollama.${selectedModel}`],
          auditEntry,
        });
        return;
      }
    }

    onSubmitQuery(raw);
    onTelemetryPulse();
  };

  const handleSendDirectEmail = async (approval: PendingApproval) => {
    setSendingEmail(true);
    const res = await sendDirectEmail({
      senderName,
      senderEmail,
      subject: customSubject,
      message: customMessage,
    });
    setSendingEmail(false);
    onTelemetryPulse();
    setApprovalFeedback(res.statusMessage);

    onLogAuditEntry({
      id: `aud_${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      intent: 'contact_action',
      connectorsRead: ['profile.contact', 'tool.formsubmit'],
      gateDecision: res.ok ? 'APPROVED' : 'APPROVAL_REQUIRED',
      summary: `Direct email (${res.durationMs}ms): ${res.statusMessage}`,
    });

    if (res.ok) {
      onResolveApproval(activeResponse.id, approval, 'approved');
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setTab('console');
    setApprovalFeedback(null);
    setCopiedDraft(false);
    onSubmitQuery(prompt);
  };

  const handleApprove = async (approval: PendingApproval) => {
    if (approval.actionType === 'open_mailto') {
      const mailtoUrl = `mailto:${approval.draftEmail?.to ?? '77loveraj63@gmail.com'}?subject=${encodeURIComponent(customSubject)}&body=${encodeURIComponent(buildFormattedMailBody())}`;
      try {
        await navigator.clipboard.writeText(buildFormattedMailBody());
      } catch {
        // Clipboard optional
      }
      const link = document.createElement('a');
      link.href = mailtoUrl;
      link.click();
      setApprovalFeedback(
        `Email app triggered for ${approval.draftEmail?.to ?? '77loveraj63@gmail.com'} (message also copied to clipboard).`
      );
    } else {
      try {
        await navigator.clipboard.writeText(approval.payload);
        setApprovalFeedback(`Copied "${approval.payload}" to clipboard.`);
      } catch {
        setApprovalFeedback(`Verified value ready: ${approval.payload}`);
      }
    }
    onResolveApproval(activeResponse.id, approval, 'approved');
  };

  const buildFormattedMailBody = () => {
    const header = [
      senderName.trim() ? `From: ${senderName.trim()}` : null,
      senderEmail.trim() ? `Reply-To: ${senderEmail.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    return header ? `${customMessage.trim()}\n\n---\n${header}` : customMessage.trim();
  };

  const handleCopyDraft = async (approval: PendingApproval) => {
    if (!approval.draftEmail) return;
    const text = `To: ${approval.draftEmail.to}\nSubject: ${customSubject}\n\n${buildFormattedMailBody()}`;
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2200);
    try {
      await navigator.clipboard.writeText(text);
      setApprovalFeedback(`Full email draft copied for ${approval.draftEmail.to}.`);
    } catch {
      setApprovalFeedback(`Email draft ready above for ${approval.draftEmail.to}.`);
    }
  };

  const handleDeny = (approval: PendingApproval) => {
    setApprovalFeedback('Side-effect denied by user. Logged to Audit Ledger.');
    onResolveApproval(activeResponse.id, approval, 'denied');
  };

  return (
    <section id="agent-console" className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
      <HudReveal direction="up" delayMs={0}>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-400">
            <Bot className="h-4 w-4" />
            Interactive Portfolio Agent
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Gate-First Query Router &amp; Role-Fit Inspector
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Modeled after Lovekush&apos;s AI Assistant: every query passes a safety gate, routes to read-only resume connectors, logs an execution trace, and gates side-effects.
          </p>
        </div>

        <div className="flex w-full flex-wrap rounded-lg border border-slate-800 bg-slate-900/90 p-1 text-xs font-medium sm:inline-flex sm:w-auto">
          <button
            type="button"
            onClick={() => setTab('console')}
            className={`flex-1 rounded-md px-3 py-1.5 text-center transition sm:flex-initial cursor-pointer ${
              tab === 'console'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Agent Console
          </button>
          <button
            type="button"
            onClick={() => setTab('fit')}
            className={`flex-1 rounded-md px-3 py-1.5 text-center transition sm:flex-initial cursor-pointer ${
              tab === 'fit'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            JD Fit Matcher
          </button>
          <button
            type="button"
            onClick={() => setTab('ledger')}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 transition sm:flex-initial cursor-pointer ${
              tab === 'ledger'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Audit Ledger
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              {auditLedger.length}
            </span>
          </button>
        </div>
        </div>
      </HudReveal>

      <HudReveal direction="scale" delayMs={100}>
        <div className="glass-panel hud-corners overflow-hidden rounded-2xl shadow-2xl shadow-black/40">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/60 px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
            <span className="ml-2 text-slate-300">portfolio-agent://gate-first-router</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400">
            <button
              type="button"
              onClick={() => void handleProbeOllama()}
              className="inline-flex items-center gap-1.5 rounded border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 text-cyan-200 transition hover:bg-cyan-500/20 cursor-pointer"
            >
              <Cpu className="h-3 w-3" />
              {ollamaBusy ? 'Ollama Generating...' : ollamaStatus}
            </button>
            {ollamaModels.length > 1 && (
              <select
                value={selectedModel}
                onChange={(e) => {
                  setSelectedModel(e.target.value);
                  setOllamaStatus(`Ollama: ${e.target.value}`);
                }}
                aria-label="Select local Ollama model"
                className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-200 focus:outline-none"
              >
                {ollamaModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}
            <span className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 text-emerald-400">
              {selectedModel ? 'LIVE LOCAL LLM' : 'GROUNDED MODE'}
            </span>
          </div>
        </div>

        {tab === 'console' && (
          <div className="p-4 sm:p-6">
            {/* Prompt Input */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Ask about AI Assistant, TCS experience, Spring Boot, LeetCode, or try 'Draft email'..."
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <Sparkles className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-slate-500" />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Run Query
              </button>
            </form>

            {/* Quick Prompts */}
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleQuickPrompt(prompt)}
                  className={`rounded-lg border px-2.5 py-1 text-xs transition cursor-pointer ${
                    prompt.startsWith('Test gate:')
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300'
                  }`}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Result + Trace Split */}
            <div className="mt-6 grid gap-5 lg:grid-cols-12">
              {/* Grounded Answer */}
              <div className="lg:col-span-7 min-w-0 rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {activeResponse.intent === 'safety_blocked' ? (
                      <ShieldAlert className="h-5 w-5 text-rose-400" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    )}
                    <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
                      Intent: <span className="text-slate-200">{activeResponse.intent}</span>
                    </span>
                  </div>
                  <span className="rounded-full border border-slate-800 bg-slate-900 px-2.5 py-0.5 font-mono text-[11px] text-sky-300">
                    Confidence: {Math.round(activeResponse.confidence * 100)}%
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-semibold text-white">
                  {activeResponse.answerTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {activeResponse.answerBody}
                </p>

                <ul className="mt-4 space-y-2">
                  {activeResponse.bulletHighlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Interactive Approval Gate */}
                {activeResponse.pendingApproval && (
                  <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-300">
                      <Lock className="h-4 w-4" />
                      Approval Gate · Side-Effect Tool Paused
                    </div>
                    <div className="mt-2 text-sm font-semibold text-white">
                      {activeResponse.pendingApproval.title}
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      {activeResponse.pendingApproval.description}
                    </p>

                    {activeResponse.pendingApproval.draftEmail && (
                      <div className="mt-3 space-y-2 rounded-lg border border-slate-800 bg-slate-950/85 p-3">
                        <div className="flex items-center justify-between font-mono text-[11px] text-amber-300">
                          <span>To: {activeResponse.pendingApproval.draftEmail.to}</span>
                          <span className="text-[10px] text-slate-400">DIRECT DISPATCH OR MAILTO</span>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            ref={nameInputRef}
                            type="text"
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            placeholder="Your Name *"
                            className="rounded-md border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                          />
                          <input
                            type="email"
                            value={senderEmail}
                            onChange={(e) => setSenderEmail(e.target.value)}
                            placeholder="Your Reply Email *"
                            className="rounded-md border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                          />
                        </div>
                        <input
                          type="text"
                          value={customSubject}
                          onChange={(e) => setCustomSubject(e.target.value)}
                          placeholder="Subject"
                          className="w-full rounded-md border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                        />
                        <textarea
                          rows={3}
                          value={customMessage}
                          onChange={(e) => setCustomMessage(e.target.value)}
                          className="w-full rounded-md border border-slate-700/80 bg-slate-900/90 p-2.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {activeResponse.pendingApproval.draftEmail && (
                        <button
                          type="button"
                          disabled={sendingEmail}
                          onClick={() => void handleSendDirectEmail(activeResponse.pendingApproval!)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          {sendingEmail ? 'Sending...' : 'Send Direct Email'}
                        </button>
                      )}
                      {activeResponse.pendingApproval.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApprove(activeResponse.pendingApproval!)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30 cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5" />
                            Launch Mail App
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeny(activeResponse.pendingApproval!)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300 cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Deny
                          </button>
                        </>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 rounded-md bg-slate-900/80 px-2.5 py-1 font-mono text-xs text-emerald-300">
                          <ClipboardCheck className="h-3.5 w-3.5" />
                          {activeResponse.pendingApproval.status.toUpperCase()}
                          {approvalFeedback ? ` — ${approvalFeedback}` : ''}
                        </div>
                      )}

                      {activeResponse.pendingApproval.draftEmail && (
                        <>
                          <a
                            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(activeResponse.pendingApproval.draftEmail.to)}&su=${encodeURIComponent(customSubject)}&body=${encodeURIComponent(buildFormattedMailBody())}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-mono text-[11px] text-cyan-200 transition hover:bg-cyan-500/20"
                          >
                            Send via Gmail
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyDraft(activeResponse.pendingApproval!)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-[11px] text-slate-200 transition hover:border-cyan-400/50 cursor-pointer"
                          >
                            {copiedDraft ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" />
                                Draft Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy Draft
                              </>
                            )}
                          </button>
                        </>
                      )}
                    </div>

                    {approvalFeedback && activeResponse.pendingApproval.status === 'pending' && (
                      <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
                        <ClipboardCheck className="h-3.5 w-3.5" />
                        {approvalFeedback}
                      </div>
                    )}
                  </div>
                )}

                {/* Grounded Citations */}
                <div className="mt-5 border-t border-slate-800/80 pt-3">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                    Grounded Citations
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeResponse.citations.map((cit) => (
                      <span
                        key={cit.source}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                      >
                        <Database className="h-3 w-3 text-sky-400" />
                        {cit.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Execution Trace */}
              <div className="lg:col-span-5 min-w-0 rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-300">
                    <Activity className="h-4 w-4 text-sky-400" />
                    Execution Trace
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {activeResponse.trace.length} stages
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {activeResponse.trace.map((step, index) => (
                    <div
                      key={step.id}
                      className="rounded-lg border border-slate-800/80 bg-slate-900/60 p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 font-mono font-semibold text-slate-200">
                          <span className="text-slate-500">0{index + 1}</span>
                          <span>{step.stage}</span>
                        </div>
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                            step.status === 'blocked'
                              ? 'bg-rose-500/20 text-rose-300'
                              : step.status === 'pending'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {step.status} · {step.durationMs}ms
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-400">{step.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'fit' && (
          <div className="p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-slate-300">
                Paste a job description or pick a target role to compute grounded overlap against verified resume facts.
              </p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_JDS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setJdInput(sample.text)}
                    className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 transition hover:border-sky-500/50 hover:text-sky-300 cursor-pointer"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <label className="block font-mono text-xs uppercase tracking-wider text-slate-400">
                  Target Role / Job Description
                </label>
                <textarea
                  rows={7}
                  value={jdInput}
                  onChange={(e) => setJdInput(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-700/80 bg-slate-950/80 p-3.5 text-sm text-slate-200 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono text-xs uppercase tracking-wider text-sky-400">
                      Grounded Role-Fit Score
                    </div>
                    <div className="mt-1 text-sm font-medium text-slate-200">
                      {fitResult.verdict}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopyScorecard}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 font-mono text-[11px] text-cyan-200 transition hover:bg-cyan-500/20 cursor-pointer"
                    >
                      {copiedScorecard ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Copied Report
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Scorecard
                        </>
                      )}
                    </button>
                    <div className="font-display text-3xl font-bold text-emerald-400">
                      {fitResult.scorePercent}%
                    </div>
                  </div>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all duration-300"
                    style={{ width: `${fitResult.scorePercent}%` }}
                  />
                </div>

                <div className="mt-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Matched Verified Skills ({fitResult.matchedSkills.length})
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {fitResult.matchedSkills.length > 0 ? (
                      fitResult.matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs text-emerald-300"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">
                        Add tech keywords (Java, Spring Boot, Python, FastAPI, SQL, React, Angular...) to match.
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Supporting Resume Evidence
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                    {fitResult.evidence.map((ev, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'ledger' && (
          <div className="p-4 sm:p-6">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Immutable session log recording every routed query, connector read, and gate decision.
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/90 font-mono uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Timestamp</th>
                    <th className="px-4 py-2.5">Intent</th>
                    <th className="px-4 py-2.5">Connectors Read</th>
                    <th className="px-4 py-2.5">Gate Decision</th>
                    <th className="px-4 py-2.5">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                  {auditLedger.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-900/40">
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-slate-400">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-sky-300">
                        {entry.intent}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-300">
                        {entry.connectorsRead.length > 0
                          ? entry.connectorsRead.join(', ')
                          : 'none'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            entry.gateDecision === 'BLOCKED' || entry.gateDecision === 'DENIED'
                              ? 'bg-rose-500/20 text-rose-300'
                              : entry.gateDecision === 'APPROVAL_REQUIRED'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {entry.gateDecision === 'BLOCKED' && (
                            <AlertTriangle className="h-3 w-3" />
                          )}
                          {entry.gateDecision}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-300">{entry.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        </div>
      </HudReveal>
    </section>
  );
}
