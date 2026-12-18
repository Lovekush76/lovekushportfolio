import {
  CERTIFICATIONS,
  CODING_PLATFORMS,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/resume';

export interface GitHubRepoSummary {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  stargazersCount: number;
  htmlUrl: string;
  updatedAt: string;
}

export interface LiveGitHubCrawlResult {
  ok: boolean;
  username: string;
  publicReposCount: number;
  repos: GitHubRepoSummary[];
  durationMs: number;
  error?: string;
}

export interface DirectEmailPayload {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}

export interface DirectEmailResult {
  ok: boolean;
  needsActivation?: boolean;
  statusMessage: string;
  durationMs: number;
}

export interface OllamaProbeResult {
  available: boolean;
  models: string[];
  error?: string;
}

export interface OllamaAnswerResult {
  ok: boolean;
  model: string;
  text: string;
  durationMs: number;
  error?: string;
}

const GITHUB_USERNAME = 'Lovekush76';
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${PROFILE.email}`;
const OLLAMA_BASE_URL = 'http://127.0.0.1:11434';

export async function fetchLiveGitHubRepos(
  fetchImpl: typeof fetch = fetch
): Promise<LiveGitHubCrawlResult> {
  const start = performance.now();
  try {
    const [userRes, reposRes] = await Promise.all([
      fetchImpl(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetchImpl(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`,
        { headers: { Accept: 'application/vnd.github+json' } }
      ),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return {
        ok: false,
        username: GITHUB_USERNAME,
        publicReposCount: 0,
        repos: [],
        durationMs: Math.max(1, Math.round(performance.now() - start)),
        error: `GitHub API returned HTTP ${!userRes.ok ? userRes.status : reposRes.status}`,
      };
    }

    const userJson = (await userRes.json()) as { public_repos?: number };
    const reposJson = (await reposRes.json()) as Array<{
      id: number;
      name: string;
      description: string | null;
      language: string | null;
      stargazers_count: number;
      html_url: string;
      updated_at: string;
    }>;

    const repos: GitHubRepoSummary[] = reposJson.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      language: r.language,
      stargazersCount: r.stargazers_count,
      htmlUrl: r.html_url,
      updatedAt: r.updated_at,
    }));

    return {
      ok: true,
      username: GITHUB_USERNAME,
      publicReposCount: userJson.public_repos ?? repos.length,
      repos,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
    };
  } catch (err) {
    return {
      ok: false,
      username: GITHUB_USERNAME,
      publicReposCount: 0,
      repos: [],
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      error: err instanceof Error ? err.message : 'Network error reaching GitHub API',
    };
  }
}

export function validateDirectEmail(payload: DirectEmailPayload): string | null {
  if (!payload.senderName.trim()) {
    return 'Please enter your name before sending.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.senderEmail.trim())) {
    return 'Please enter a valid reply email address.';
  }
  if (!payload.message.trim() || payload.message.trim().length < 10) {
    return 'Please write a short message (at least 10 characters).';
  }
  return null;
}

export async function sendDirectEmail(
  payload: DirectEmailPayload,
  fetchImpl: typeof fetch = fetch
): Promise<DirectEmailResult> {
  const start = performance.now();
  const validationError = validateDirectEmail(payload);
  if (validationError) {
    return {
      ok: false,
      statusMessage: validationError,
      durationMs: 1,
    };
  }

  try {
    const formData = new FormData();
    formData.append('name', payload.senderName.trim());
    formData.append('email', payload.senderEmail.trim());
    formData.append(
      '_subject',
      payload.subject.trim() || `Portfolio Inquiry from ${payload.senderName.trim()}`
    );
    formData.append('message', payload.message.trim());
    formData.append('_template', 'table');
    formData.append('_captcha', 'false');

    const res = await fetchImpl(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
    });

    const durationMs = Math.max(1, Math.round(performance.now() - start));
    if (!res.ok) {
      return {
        ok: false,
        statusMessage: `Direct mail relay returned HTTP ${res.status}. Click "Send via Gmail" or "Launch Mail App" below to deliver immediately.`,
        durationMs,
      };
    }

    const data = (await res.json()) as { success?: string | boolean; message?: string };
    const accepted = data.success === true || data.success === 'true';
    const rawMsg = data.message ?? '';
    const needsActivation = /activat|confirm|verify/i.test(rawMsg);

    return {
      ok: accepted,
      needsActivation,
      statusMessage: accepted
        ? `Message delivered directly to ${PROFILE.email}!`
        : needsActivation
          ? `One-time FormSubmit activation sent to ${PROFILE.email}. Click "Send via Gmail" below to send immediately.`
          : rawMsg || `Could not auto-relay — click "Send via Gmail" below to send immediately.`,
      durationMs,
    };
  } catch {
    return {
      ok: false,
      statusMessage: `Browser blocked direct relay — click "Send via Gmail" or "Launch Mail App" below to send immediately.`,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
    };
  }
}

export async function probeLocalOllama(
  fetchImpl: typeof fetch = fetch
): Promise<OllamaProbeResult> {
  try {
    const res = await fetchImpl(`${OLLAMA_BASE_URL}/api/tags`);
    if (!res.ok) {
      return { available: false, models: [], error: `HTTP ${res.status}` };
    }
    const json = (await res.json()) as { models?: Array<{ name: string }> };
    const models = (json.models ?? []).map((m) => m.name);
    return { available: models.length > 0, models };
  } catch {
    return {
      available: false,
      models: [],
      error: 'Local Ollama not detected on 127.0.0.1:11434',
    };
  }
}

function buildGroundedContextPrompt(question: string): string {
  const summary = [
    `Candidate: ${PROFILE.name} | ${PROFILE.headline} | ${PROFILE.location}`,
    `Contact: ${PROFILE.email} | ${PROFILE.phone} | GitHub: ${PROFILE.links.github}`,
    `Experience: ${EXPERIENCE.map((e) => `${e.role} @ ${e.company} (${e.period}): ${e.bullets.join(' ')}`).join(' | ')}`,
    `Projects: ${PROJECTS.map((p) => `${p.title} (${p.year}) [${p.stack.join(', ')}]: ${p.bullets.join(' ')}`).join(' | ')}`,
    `Skills: ${SKILL_GROUPS.map((g) => `${g.category}: ${g.items.join(', ')}`).join(' | ')}`,
    `Problems Solved: ${CODING_PLATFORMS.map((c) => c.description).join(' ')}`,
    `Education: ${EDUCATION.map((e) => `${e.institution} - ${e.degree} (${e.score}, ${e.period})`).join(' | ')}`,
    `Certifications: ${CERTIFICATIONS.map((c) => `${c.title} - ${c.issuer} (${c.status ?? 'Completed'})`).join(' | ')}`,
  ].join('\n');

  return [
    'You are Lovekush Kumar’s Portfolio Agent. Answer concisely using ONLY the verified facts below. Do not invent metrics or companies.',
    '',
    summary,
    '',
    `Recruiter Question: ${question}`,
  ].join('\n');
}

export async function queryLocalOllama(
  question: string,
  model: string,
  fetchImpl: typeof fetch = fetch
): Promise<OllamaAnswerResult> {
  const start = performance.now();
  try {
    const res = await fetchImpl(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt: buildGroundedContextPrompt(question),
        stream: false,
      }),
    });

    const durationMs = Math.max(1, Math.round(performance.now() - start));
    if (!res.ok) {
      return {
        ok: false,
        model,
        text: '',
        durationMs,
        error: `Ollama HTTP ${res.status}`,
      };
    }
    const json = (await res.json()) as { response?: string };
    return {
      ok: Boolean(json.response),
      model,
      text: (json.response ?? '').trim(),
      durationMs,
    };
  } catch (err) {
    return {
      ok: false,
      model,
      text: '',
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      error: err instanceof Error ? err.message : 'Ollama request failed',
    };
  }
}
