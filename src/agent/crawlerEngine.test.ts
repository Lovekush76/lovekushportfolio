import { describe, expect, it } from 'vitest';
import { crawlPortfolioKeyword, executeWorkerFunction } from './crawlerEngine';
import { routeQuery } from './router';

describe('Portfolio Crawler Engine', () => {
  it('executes all 4 crawler worker functions and returns grounded hits', () => {
    const blockedProbe = routeQuery('http://169.254.169.254/latest/meta-data');
    const ledger = [blockedProbe.auditEntry];

    const c1 = executeWorkerFunction('CRAWLER-01', ledger);
    expect(c1.functionName).toBe('indexAuraArchitecture()');
    expect(c1.itemsIndexed).toBe(4);

    const c2 = executeWorkerFunction('CRAWLER-02', ledger);
    expect(c2.functionName).toBe('auditSecurityGates()');
    expect(c2.hits.some((h) => h.snippet.includes('PASS'))).toBe(true);

    const c3 = executeWorkerFunction('CRAWLER-03', ledger);
    expect(c3.functionName).toBe('crawlEnterpriseAndWebSystems()');
    expect(c3.hits.some((h) => h.title.includes('Hero Parts'))).toBe(true);

    const c4 = executeWorkerFunction('CRAWLER-04', ledger);
    expect(c4.functionName).toBe('indexMetricsAndCredentials()');
    expect(c4.hits.some((h) => h.title.includes('LeetCode'))).toBe(true);
  });

  it('crawls portfolio records by keyword accurately', () => {
    const grafana = crawlPortfolioKeyword('Grafana');
    expect(grafana.status).toBe('MATCHED');
    expect(grafana.itemsIndexed).toBeGreaterThanOrEqual(2);

    const empty = crawlPortfolioKeyword('nonexistent_xyz_token');
    expect(empty.status).toBe('EMPTY');
    expect(empty.itemsIndexed).toBe(0);
  });
});
