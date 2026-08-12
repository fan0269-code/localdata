import { describe, expect, it } from 'vitest';

import { assessFileSelectionRequest } from '../../lib/privacy/network-allowlist';

const origin = 'http://127.0.0.1:4173';

describe('file selection without engine network allowlist', () => {
  const boundary = {
    documentPaths: ['/', '/workspace/'],
    staticAssetPaths: ['/_next/static/chunks/app.js'],
    approvedQueryValues: ['framework-token'],
  } as const;

  it.each([
    ['GET', `${origin}/`, false],
    ['HEAD', `${origin}/workspace/`, false],
    ['GET', `${origin}/_next/static/chunks/app.js`, false],
    ['GET', `${origin}/workspace.txt?_rsc=framework-token`, false],
    ['GET', `${origin}/__next._tree.txt?_rsc=framework-token`, false],
    ['GET', `${origin}/workspace/index.txt?_rsc=framework-token`, false],
  ] as const)('allows reviewed static request %s %s', (method, url, hasBody) => {
    expect(assessFileSelectionRequest({ method, url, hasBody }, origin, boundary)).toEqual({
      allowed: true,
      reason: 'approved-static-same-origin',
    });
  });

  it('allows only explicitly supplied static document paths', () => {
    expect(assessFileSelectionRequest(
      { method: 'GET', url: `${origin}/privacy.txt?_rsc=framework-token`, hasBody: false },
      origin,
      { documentPaths: ['/', '/workspace/', '/privacy/'], staticAssetPaths: [], approvedQueryValues: ['framework-token'] },
    ).allowed).toBe(true);
    expect(assessFileSelectionRequest(
      { method: 'GET', url: `${origin}/unlisted.txt?_rsc=framework-token`, hasBody: false },
      origin,
      { documentPaths: ['/', '/workspace/', '/privacy/'], staticAssetPaths: [], approvedQueryValues: ['framework-token'] },
    ).allowed).toBe(false);
  });

  it('rejects unmanifested static assets and hash-shaped framework query values', () => {
    expect(assessFileSelectionRequest(
      { method: 'GET', url: `${origin}/_next/static/chunks/unreviewed.js`, hasBody: false },
      origin,
      boundary,
    ).allowed).toBe(false);
    for (const path of ['worker.js', 'engine.js', 'sqlite-engine.js']) {
      expect(assessFileSelectionRequest(
        { method: 'GET', url: `${origin}/_next/static/chunks/${path}`, hasBody: false },
        origin,
        { ...boundary, staticAssetPaths: [...boundary.staticAssetPaths, `/_next/static/chunks/${path}`] },
      ).allowed).toBe(false);
    }
    expect(assessFileSelectionRequest(
      { method: 'GET', url: `${origin}/workspace.txt?_rsc=${'a'.repeat(64)}`, hasBody: false },
      origin,
      boundary,
    ).allowed).toBe(false);
    expect(assessFileSelectionRequest(
      { method: 'GET', url: `${origin}/workspace.txt?_rsc=${'a'.repeat(32)}`, hasBody: false },
      origin,
      boundary,
    ).allowed).toBe(false);
    expect(assessFileSelectionRequest(
      { method: 'GET', url: `${origin}/_next/static/chunks`, hasBody: false },
      origin,
      boundary,
    ).allowed).toBe(false);
  });

  it.each([
    ['POST', `${origin}/workspace/`, true],
    ['GET', `${origin}/api/upload`, false],
    ['GET', `${origin}/duckdb.wasm`, false],
    ['GET', `${origin}/engine-worker.js`, false],
    ['GET', 'https://assets.example.test/chunk.js', false],
    ['GET', `${origin}/workspace/?filename=private.csv`, false],
    ['GET', `${origin}/workspace.txt?_rsc=ok&filename=private.csv`, false],
  ] as const)('rejects request outside the scoped static boundary: %s %s', (method, url, hasBody) => {
    expect(assessFileSelectionRequest({ method, url, hasBody }, origin, boundary).allowed).toBe(false);
  });
});
