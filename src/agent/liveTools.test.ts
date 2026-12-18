import { describe, expect, it, vi } from 'vitest';
import {
  fetchLiveGitHubRepos,
  probeLocalOllama,
  queryLocalOllama,
  sendDirectEmail,
  validateDirectEmail,
} from './liveTools';

describe('Option 1 Live Functional Agent Tools', () => {
  it('crawls live GitHub user & repos cleanly and handles API errors', async () => {
    const mockFetch = vi.fn(async (url: RequestInfo | URL) => {
      const u = String(url);
      if (u.endsWith('/users/Lovekush76')) {
        return new Response(JSON.stringify({ public_repos: 12 }), { status: 200 });
      }
      return new Response(
        JSON.stringify([
          {
            id: 1,
            name: 'lovekushportfolio',
            description: 'Agentic Portfolio',
            language: 'TypeScript',
            stargazers_count: 5,
            html_url: 'https://github.com/Lovekush76/lovekushportfolio',
            updated_at: '2026-12-18T10:00:00Z',
          },
        ]),
        { status: 200 }
      );
    }) as unknown as typeof fetch;

    const okRes = await fetchLiveGitHubRepos(mockFetch);
    expect(okRes.ok).toBe(true);
    expect(okRes.publicReposCount).toBe(12);
    expect(okRes.repos[0].name).toBe('lovekushportfolio');

    const failFetch = vi.fn(async () => new Response('rate limit', { status: 403 })) as unknown as typeof fetch;
    const failRes = await fetchLiveGitHubRepos(failFetch);
    expect(failRes.ok).toBe(false);
    expect(failRes.error).toContain('403');
  });

  it('validates and sends direct email via FormSubmit', async () => {
    expect(
      validateDirectEmail({
        senderName: '',
        senderEmail: 'bad',
        subject: 'Hi',
        message: 'Short',
      })
    ).toContain('name');

    const mockFetch = vi.fn(async () =>
      new Response(JSON.stringify({ success: 'true' }), { status: 200 })
    ) as unknown as typeof fetch;

    const sent = await sendDirectEmail(
      {
        senderName: 'Recruiter',
        senderEmail: 'hr@example.com',
        subject: 'Interview',
        message: 'We would love to schedule a backend interview with you.',
      },
      mockFetch
    );
    expect(sent.ok).toBe(true);
    expect(sent.statusMessage).toContain('77loveraj63@gmail.com');

    const activateFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({ success: 'false', message: 'This form needs Activation.' }),
        { status: 200 }
      )
    ) as unknown as typeof fetch;

    const actRes = await sendDirectEmail(
      {
        senderName: 'Recruiter',
        senderEmail: 'hr@example.com',
        subject: 'Interview',
        message: 'We would love to schedule a backend interview with you.',
      },
      activateFetch
    );
    expect(actRes.ok).toBe(false);
    expect(actRes.needsActivation).toBe(true);
    expect(actRes.statusMessage).toContain('Send via Gmail');
  });

  it('probes and queries local Ollama cleanly', async () => {
    const mockFetch = vi.fn(async (url: RequestInfo | URL) => {
      if (String(url).includes('/api/tags')) {
        return new Response(
          JSON.stringify({ models: [{ name: 'qwen2.5:1.5b' }] }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({ response: 'Lovekush is a System Engineer at TCS.' }),
        { status: 200 }
      );
    }) as unknown as typeof fetch;

    const probe = await probeLocalOllama(mockFetch);
    expect(probe.available).toBe(true);
    expect(probe.models).toEqual(['qwen2.5:1.5b']);

    const answer = await queryLocalOllama('Tell me about Lovekush', 'qwen2.5:1.5b', mockFetch);
    expect(answer.ok).toBe(true);
    expect(answer.text).toContain('TCS');
  });
});
