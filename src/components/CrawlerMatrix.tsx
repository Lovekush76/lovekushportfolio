import { useEffect, useState, type FormEvent } from 'react';
import {
  Activity,
  Bot,
  Compass,
  Cpu,
  ExternalLink,
  GitBranch,
  Pause,
  Play,
  Radar,
  RefreshCw,
  Search,
  Sparkles,
  TerminalSquare,
} from 'lucide-react';
import {
  CRAWLER_WORKERS,
  crawlPortfolioKeyword,
  executeWorkerFunction,
  type CrawlerRunReport,
  type CrawlerWorkerId,
} from '../agent/crawlerEngine';
import { fetchLiveGitHubRepos, type LiveGitHubCrawlResult } from '../agent/liveTools';
import type { AuditLedgerEntry } from '../agent/router';
import { HudReveal } from './HudReveal';

interface GraphNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  color: string;
  crawlerId: CrawlerWorkerId;
  prompt: string;
  metrics: string[];
}

interface CrawlLog {
  id: string;
  time: string;
  crawler: string;
  fnName: string;
  nodeLabel: string;
  latencyMs: number;
}

interface CrawlerMatrixProps {
  auditLedger: AuditLedgerEntry[];
  onAskPrompt: (prompt: string) => void;
  onTelemetryPulse: () => void;
}

const GRAPH_NODES: GraphNode[] = [
  {
    id: 'core',
    label: 'LOVEKUSH.OS',
    sublabel: 'TCS System Engineer · Whitefield, Bengaluru',
    x: 340,
    y: 185,
    color: '#22d3ee',
    crawlerId: 'CRAWLER-01',
    prompt: 'Give me an engineering summary of Lovekush',
    metrics: ['9.16 B.Tech CGPA', 'May 2025 – Present @ TCS', '1,100+ Problems Solved'],
  },
  {
    id: 'hero-parts',
    label: 'HERO PARTS',
    sublabel: 'Ajeet Auto Centre · FastAPI + GST Billing',
    x: 340,
    y: 44,
    color: '#38bdf8',
    crawlerId: 'CRAWLER-03',
    prompt: 'Tell me about Hero Parts Ajeet Auto Centre',
    metrics: [
      'FastAPI + SQLite WAL + Pytest',
      'Hero VIN Prefix & Rack Search',
      'CGST/SGST & IGST A4 Invoices',
    ],
  },
  {
    id: 'ai-assistant',
    label: 'AURA AI',
    sublabel: '54 Endpoints · 6 Local LLMs · Voice HUD',
    x: 120,
    y: 92,
    color: '#10b981',
    crawlerId: 'CRAWLER-01',
    prompt: 'Walk me through the Aura AI Assistant architecture',
    metrics: [
      'Python + FastAPI + React + TS',
      'Ollama 6-LLM Router + Voice HUD',
      '493 Automated Tests / 24 Modules',
    ],
  },
  {
    id: 'gate-router',
    label: 'GATE & LEDGER',
    sublabel: 'Approval Gates · SSRF · Sandbox',
    x: 560,
    y: 92,
    color: '#a855f7',
    crawlerId: 'CRAWLER-02',
    prompt: 'Walk me through the Aura AI Assistant architecture',
    metrics: [
      'Gate-First Router',
      'Read-Only Google/Android Connectors',
      'SSRF Guard + Code Sandbox',
    ],
  },
  {
    id: 'sqlite-fts5',
    label: 'SQLITE FTS5',
    sublabel: 'Hybrid Memory + Embeddings',
    x: 120,
    y: 270,
    color: '#38bdf8',
    crawlerId: 'CRAWLER-02',
    prompt: 'Walk me through the Aura AI Assistant architecture',
    metrics: ['SQLite FTS5 Full-Text Search', 'Vector Embeddings Recall', 'Local-First Persistence'],
  },
  {
    id: 'tcs-java',
    label: 'TCS // SPRING',
    sublabel: 'Java · Spring Boot · SQL',
    x: 560,
    y: 270,
    color: '#10b981',
    crawlerId: 'CRAWLER-03',
    prompt: 'What is his Java & Spring Boot experience at TCS?',
    metrics: [
      'Java Backend Business Logic',
      'SQL Database Integration',
      'Train, Invoice & Canteen Systems',
    ],
  },
  {
    id: 'algo-core',
    label: 'PROBLEMS SOLVED',
    sublabel: 'LeetCode 300+ · CodeChef 800+',
    x: 340,
    y: 320,
    color: '#f59e0b',
    crawlerId: 'CRAWLER-04',
    prompt: 'Show LeetCode, CodeChef & technical skills',
    metrics: [
      '300+ LeetCode Problems Solved',
      '800+ CodeChef Problems Solved',
      'QJ Spiders Java Full Stack & Udemy',
    ],
  },
];

const GRAPH_EDGES: Array<[string, string]> = [
  ['core', 'hero-parts'],
  ['core', 'ai-assistant'],
  ['core', 'gate-router'],
  ['core', 'sqlite-fts5'],
  ['core', 'tcs-java'],
  ['core', 'algo-core'],
  ['hero-parts', 'ai-assistant'],
  ['hero-parts', 'gate-router'],
  ['ai-assistant', 'sqlite-fts5'],
  ['gate-router', 'tcs-java'],
  ['sqlite-fts5', 'algo-core'],
  ['algo-core', 'tcs-java'],
];

export function CrawlerMatrix({
  auditLedger,
  onAskPrompt,
  onTelemetryPulse,
}: CrawlerMatrixProps) {
  const [isCrawling, setIsCrawling] = useState(true);
  const [tickIndex, setTickIndex] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('ai-assistant');
  const [keywordInput, setKeywordInput] = useState('');
  const [githubCrawl, setGithubCrawl] = useState<LiveGitHubCrawlResult | null>(null);
  const [crawlingGithub, setCrawlingGithub] = useState(false);
  const [activeReport, setActiveReport] = useState<CrawlerRunReport>(() =>
    executeWorkerFunction('CRAWLER-01', auditLedger)
  );
  const [logs, setLogs] = useState<CrawlLog[]>([
    {
      id: 'init-1',
      time: new Date().toLocaleTimeString(),
      crawler: 'CRAWLER-01',
      fnName: 'indexAuraArchitecture()',
      nodeLabel: 'AURA AI (7 modules indexed)',
      latencyMs: 1.4,
    },
    {
      id: 'init-2',
      time: new Date().toLocaleTimeString(),
      crawler: 'CRAWLER-02',
      fnName: 'auditSecurityGates()',
      nodeLabel: 'SSRF + Injection self-tests PASS',
      latencyMs: 1.2,
    },
    {
      id: 'init-3',
      time: new Date().toLocaleTimeString(),
      crawler: 'CRAWLER-03',
      fnName: 'crawlEnterpriseAndWebSystems()',
      nodeLabel: 'TCS + Hero Parts + 3 Spring Apps',
      latencyMs: 1.6,
    },
  ]);

  useEffect(() => {
    if (!isCrawling) return;
    const timer = window.setInterval(() => {
      setTickIndex((prev) => {
        const next = prev + 1;
        const worker = CRAWLER_WORKERS[next % CRAWLER_WORKERS.length];
        const report = executeWorkerFunction(worker.id, auditLedger);
        setLogs((curr) => [
          {
            id: `log-${next}-${Math.random().toString(36).slice(2, 6)}`,
            time: new Date().toLocaleTimeString(),
            crawler: worker.id,
            fnName: report.functionName,
            nodeLabel: `${report.itemsIndexed} records verified`,
            latencyMs: report.durationMs,
          },
          ...curr.slice(0, 6),
        ]);
        return next;
      });
    }, 2400);

    return () => window.clearInterval(timer);
  }, [isCrawling, auditLedger]);

  const runLiveGitHubCrawl = async () => {
    setCrawlingGithub(true);
    const result = await fetchLiveGitHubRepos();
    setGithubCrawl(result);
    setCrawlingGithub(false);
    onTelemetryPulse();

    if (result.ok) {
      setActiveReport({
        crawlerId: 'CRAWLER-03',
        functionName: 'fetchLiveGitHubRepos("Lovekush76")',
        targetUri: 'https://api.github.com/users/Lovekush76/repos',
        itemsIndexed: result.repos.length,
        durationMs: result.durationMs,
        status: 'MATCHED',
        hits: result.repos.slice(0, 4).map((repo) => ({
          id: `gh-${repo.id}`,
          source: 'github.api.live',
          title: `${repo.name}${repo.language ? ` · ${repo.language}` : ''}`,
          snippet:
            repo.description ??
            `Updated ${new Date(repo.updatedAt).toLocaleDateString()} · ${repo.stargazersCount} stars`,
        })),
      });
      setLogs((prev) => [
        {
          id: `gh-${Date.now()}`,
          time: new Date().toLocaleTimeString(),
          crawler: 'GITHUB-LIVE',
          fnName: 'fetchLiveGitHubRepos()',
          nodeLabel: `${result.publicReposCount} public repos indexed`,
          latencyMs: result.durationMs,
        },
        ...prev.slice(0, 6),
      ]);
    }
  };

  useEffect(() => {
    void runLiveGitHubCrawl();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedNode =
    GRAPH_NODES.find((n) => n.id === selectedNodeId) ?? GRAPH_NODES[0];

  const handleRunWorker = (workerId: CrawlerWorkerId, nodeId?: string) => {
    if (nodeId) setSelectedNodeId(nodeId);
    const report = executeWorkerFunction(workerId, auditLedger);
    setActiveReport(report);
    onTelemetryPulse();
    setLogs((prev) => [
      {
        id: `manual-${Date.now()}`,
        time: new Date().toLocaleTimeString(),
        crawler: workerId,
        fnName: report.functionName,
        nodeLabel: `${report.itemsIndexed} records indexed`,
        latencyMs: report.durationMs,
      },
      ...prev.slice(0, 6),
    ]);
  };

  const triggerManualSweep = () => {
    setIsCrawling(true);
    setTickIndex((t) => t + 1);
    const sweepReports = CRAWLER_WORKERS.map((w) =>
      executeWorkerFunction(w.id, auditLedger)
    );
    setActiveReport(sweepReports[0]);
    const sweepLogs: CrawlLog[] = sweepReports.map((rep, i) => ({
      id: `sweep-${Date.now()}-${i}`,
      time: new Date().toLocaleTimeString(),
      crawler: rep.crawlerId,
      fnName: rep.functionName,
      nodeLabel: `SWEEP: ${rep.itemsIndexed} items (${rep.status})`,
      latencyMs: rep.durationMs,
    }));
    setLogs((prev) => [...sweepLogs, ...prev].slice(0, 7));
  };

  const handleKeywordCrawl = (e: FormEvent) => {
    e.preventDefault();
    if (!keywordInput.trim()) return;
    const q = keywordInput.trim().toLowerCase();
    const report = crawlPortfolioKeyword(keywordInput);

    const ghHits = (githubCrawl?.repos ?? [])
      .filter((r) =>
        `${r.name} ${r.description ?? ''} ${r.language ?? ''}`
          .toLowerCase()
          .includes(q)
      )
      .map((r) => ({
        id: `kw-gh-${r.id}`,
        source: 'github.api.live',
        title: `GitHub Repo: ${r.name}${r.language ? ` · ${r.language}` : ''}`,
        snippet: r.description ?? `Updated ${new Date(r.updatedAt).toLocaleDateString()}`,
      }));

    const mergedHits = [...report.hits, ...ghHits];
    const mergedReport: CrawlerRunReport = {
      ...report,
      itemsIndexed: mergedHits.length,
      status: mergedHits.length > 0 ? 'MATCHED' : 'EMPTY',
      hits: mergedHits,
    };

    setActiveReport(mergedReport);
    onTelemetryPulse();
    setLogs((prev) => [
      {
        id: `kw-${Date.now()}`,
        time: new Date().toLocaleTimeString(),
        crawler: mergedReport.crawlerId,
        fnName: mergedReport.functionName,
        nodeLabel: `${mergedReport.itemsIndexed} hit(s) (${mergedReport.status})`,
        latencyMs: mergedReport.durationMs,
      },
      ...prev.slice(0, 6),
    ]);
  };

  return (
    <section
      id="crawlers"
      className="mx-auto max-w-7xl px-4 pt-8 pb-2 sm:px-6 lg:px-8"
    >
      <HudReveal direction="up" delayMs={0}>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-400">
            <Radar className="h-4 w-4 animate-spin" style={{ animationDuration: '6s' }} />
            Autonomous Crawler Swarm
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Live Neural Knowledge Graph &amp; Index Crawlers
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Click any node or crawler worker to execute live resume indexing, security gate self-checks, or keyword crawls across Lovekush&apos;s systems.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void runLiveGitHubCrawl()}
            disabled={crawlingGithub}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 font-mono text-xs text-sky-200 transition hover:bg-sky-500/25 disabled:opacity-60 cursor-pointer"
          >
            <GitBranch className="h-3.5 w-3.5" />
            {crawlingGithub ? 'Crawling GitHub...' : 'Crawl Live GitHub'}
          </button>
          <button
            type="button"
            onClick={() => setIsCrawling((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-mono text-xs text-cyan-300 transition hover:bg-cyan-500/20 cursor-pointer"
          >
            {isCrawling ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause Swarm
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Resume Swarm
              </>
            )}
          </button>
          <button
            type="button"
            onClick={triggerManualSweep}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs text-emerald-300 transition hover:bg-emerald-500/25 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Dispatch Full Sweep
          </button>
        </div>
        </div>
      </HudReveal>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Futuristic SVG Knowledge Graph */}
        <HudReveal direction="left" delayMs={80} className="lg:col-span-7 min-w-0">
          <div className="glass-panel hud-corners h-full rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <Compass className="h-3.5 w-3.5" />
                TOPOLOGY://LOVEKUSH-SYSTEM-GRAPH
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isCrawling ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'
                  }`}
                />
                {isCrawling ? '4 CRAWLERS ACTIVE' : 'SWARM PAUSED'}
              </span>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-slate-800/90 bg-[#04070D]/95">
              <svg
                viewBox="0 0 680 395"
                className="h-auto w-full select-none"
                role="img"
                aria-label="Interactive crawler topology graph"
              >
                <defs>
                  <filter id="glow-node" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <radialGradient id="radar-sweep" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(34, 211, 238, 0.16)" />
                    <stop offset="70%" stopColor="rgba(16, 185, 129, 0.05)" />
                    <stop offset="100%" stopColor="transparent" />
                  </radialGradient>
                </defs>

                {/* Subtle concentric radar rings */}
                <circle
                  cx="340"
                  cy="185"
                  r="95"
                  fill="url(#radar-sweep)"
                  stroke="rgba(34, 211, 238, 0.12)"
                  strokeDasharray="3 5"
                />
                <circle
                  cx="340"
                  cy="185"
                  r="175"
                  fill="none"
                  stroke="rgba(16, 185, 129, 0.1)"
                  strokeDasharray="4 6"
                />

                {/* Planar Circuit Edges + Single-Direction Non-Crossing Crawler Pulses */}
                {GRAPH_EDGES.map(([fromId, toId], idx) => {
                  const from = GRAPH_NODES.find((n) => n.id === fromId)!;
                  const to = GRAPH_NODES.find((n) => n.id === toId)!;
                  const dx = to.x - from.x;
                  const dy = to.y - from.y;
                  const len = Math.hypot(dx, dy) || 1;
                  const pad = 22;
                  const sx = from.x + (dx / len) * pad;
                  const sy = from.y + (dy / len) * pad;
                  const ex = to.x - (dx / len) * pad;
                  const ey = to.y - (dy / len) * pad;
                  const pathId = `edge-${fromId}-${toId}`;
                  const lineD = `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
                  const pulseD = `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;
                  const pulseColor = idx % 2 === 0 ? '#22d3ee' : '#10b981';

                  return (
                    <g key={pathId}>
                      <path
                        id={pathId}
                        d={lineD}
                        stroke="rgba(56, 189, 248, 0.25)"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        fill="none"
                      />
                      {isCrawling && (
                        <circle r="3.2" fill={pulseColor} filter="url(#glow-node)">
                          <animateMotion
                            dur={`${2.3 + (idx % 4) * 0.45}s`}
                            repeatCount="indefinite"
                            path={pulseD}
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}

                {/* Clickable System Nodes */}
                {GRAPH_NODES.map((node) => {
                  const isSelected = node.id === selectedNode.id;
                  const activeWorker = CRAWLER_WORKERS[tickIndex % CRAWLER_WORKERS.length];
                  const isBeingCrawled =
                    isCrawling &&
                    activeWorker.route[tickIndex % activeWorker.route.length] === node.id;

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      onClick={() => handleRunWorker(node.crawlerId, node.id)}
                      className="cursor-pointer"
                    >
                      {(isSelected || isBeingCrawled) && (
                        <circle
                          r="25"
                          fill="none"
                          stroke={node.color}
                          strokeOpacity="0.6"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                        />
                      )}
                      <circle
                        r="16"
                        fill="#070E1A"
                        stroke={node.color}
                        strokeWidth={isSelected ? '2.5' : '1.75'}
                        filter={isSelected ? 'url(#glow-node)' : undefined}
                      />
                      <circle r="5" fill={node.color} />

                      <rect
                        x="-76"
                        y="22"
                        width="152"
                        height="26"
                        rx="6"
                        fill="#060B16"
                        stroke={isSelected ? node.color : 'rgba(148, 163, 184, 0.45)'}
                        strokeWidth={isSelected ? '1.5' : '1'}
                      />
                      <text
                        y="39"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="10.5"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="700"
                        letterSpacing="0.4"
                      >
                        {node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Quick Accessible Node Selector Pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {GRAPH_NODES.map((node) => {
                const isSelected = node.id === selectedNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleRunWorker(node.crawlerId, node.id)}
                    className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-medium transition cursor-pointer ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {node.label}
                  </button>
                );
              })}
            </div>

            {githubCrawl?.ok && githubCrawl.repos.length > 0 && (
              <div className="mt-3 rounded-lg border border-slate-800/80 bg-slate-950/70 p-2.5">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-sky-300">
                  <span className="inline-flex items-center gap-1">
                    <GitBranch className="h-3 w-3" />
                    LIVE GITHUB REPOS ({githubCrawl.publicReposCount})
                  </span>
                  <span className="text-slate-500">{githubCrawl.durationMs}ms</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {githubCrawl.repos.slice(0, 4).map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] text-slate-200 transition hover:border-sky-400/50 hover:text-sky-200"
                    >
                      <span>{repo.name}</span>
                      {repo.language && (
                        <span className="text-emerald-400">· {repo.language}</span>
                      )}
                      <ExternalLink className="h-2.5 w-2.5 text-slate-500" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Targeted Keyword Crawler Bar */}
          <form
            onSubmit={handleKeywordCrawl}
            className="mt-4 flex flex-col gap-2 border-t border-slate-800/80 pt-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-cyan-400" />
              <input
                type="text"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                placeholder="Crawl portfolio records by keyword (e.g. Grafana, Spring Boot, FTS5, Postman)..."
                className="w-full rounded-lg border border-slate-700/80 bg-slate-950/90 py-2 pl-8 pr-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 font-mono text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25 cursor-pointer"
            >
              Crawl Keyword
            </button>
          </form>
          </div>
        </HudReveal>

        {/* Right Panel: Node Dossier + Clickable Crawler Workers + Live Function Output */}
        <div className="lg:col-span-5 min-w-0 flex flex-col gap-3">
          {/* Selected Node Dossier */}
          <HudReveal direction="right" delayMs={150}>
            <div className="glass-panel hud-corners rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                  <Cpu className="h-4 w-4" />
                  Node · {selectedNode.label}
                </div>
                <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                  {selectedNode.crawlerId}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">{selectedNode.sublabel}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {selectedNode.metrics.map((m) => (
                  <span
                    key={m}
                    className="rounded-md border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10.5px] text-cyan-200"
                  >
                    {m}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onAskPrompt(selectedNode.prompt)}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:brightness-110 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask Agent About {selectedNode.label}
              </button>
            </div>
          </HudReveal>

          {/* Clickable Crawler Workers */}
          <HudReveal direction="right" delayMs={220} className="flex-1">
            <div className="glass-panel flex h-full flex-col justify-between rounded-2xl p-4">
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Bot className="h-3.5 w-3.5 text-emerald-400" />
                    Crawler Workers
                  </span>
                  <span className="text-[10px] text-cyan-400">CLICK TO EXECUTE</span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {CRAWLER_WORKERS.map((c, idx) => {
                    const isActive = isCrawling && tickIndex % CRAWLER_WORKERS.length === idx;
                    const isInspected = activeReport.crawlerId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleRunWorker(c.id)}
                        className={`rounded-lg border px-2.5 py-1.5 text-left transition cursor-pointer ${
                          isInspected
                            ? 'border-emerald-400/70 bg-emerald-500/12'
                            : isActive
                              ? 'border-cyan-400/60 bg-cyan-500/10'
                              : 'border-slate-800 bg-slate-950/60 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="font-semibold text-slate-100">{c.id}</span>
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: c.color }}
                          />
                        </div>
                        <div className="truncate font-mono text-[9.5px] text-cyan-300/90">
                          {c.codename}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Active Crawler Function Result (Compact 2x2 Grid) */}
                <div className="mt-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1.5 truncate text-emerald-300">
                      <TerminalSquare className="h-3.5 w-3.5 shrink-0" />
                      {activeReport.functionName}
                    </span>
                    <span className="shrink-0 text-slate-400">
                      {activeReport.itemsIndexed} hits · {activeReport.durationMs}ms
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {activeReport.hits.length === 0 ? (
                      <div className="col-span-2 font-mono text-[11px] text-slate-500">
                        No records matched. Try &quot;Java&quot;, &quot;Ollama&quot;, &quot;GST&quot;, or &quot;Grafana&quot;.
                      </div>
                    ) : (
                      activeReport.hits.slice(0, 4).map((hit) => (
                        <div
                          key={hit.id}
                          title={hit.snippet}
                          className="rounded border border-slate-800/80 bg-slate-900/75 px-2.5 py-1.5 text-[10.5px]"
                        >
                          <div className="truncate font-mono font-semibold text-cyan-200">
                            {hit.title}
                          </div>
                          <div className="mt-0.5 truncate text-slate-400">
                            {hit.snippet}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-2.5 border-t border-slate-800/80 pt-2">
                <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Activity className="h-3 w-3 text-cyan-400" />
                    Live Stream
                  </span>
                  {githubCrawl?.ok && (
                    <a
                      href={`https://github.com/${githubCrawl.username}?tab=repositories`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                    >
                      GitHub: {githubCrawl.publicReposCount} repos
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>
                <div className="space-y-1 font-mono text-[10px]">
                  {logs.slice(0, 2).map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-2 rounded bg-slate-950/80 px-2 py-1 text-slate-300"
                    >
                      <span className="truncate">
                        <span className="text-cyan-400">[{log.crawler}]</span>{' '}
                        <span className="text-emerald-300">{log.fnName}</span> → {log.nodeLabel}
                      </span>
                      <span className="shrink-0 text-emerald-400">
                        {log.latencyMs}ms
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </HudReveal>
        </div>
      </div>
    </section>
  );
}
