import { createHash, randomUUID } from 'node:crypto';
import { readdir } from 'node:fs/promises';
import { relative, resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { assessFileSelectionRequest } from '../../lib/privacy/network-allowlist';
import { listToolDefinitions } from '../../tools/registry';

type BrowserAttempt = Readonly<{
  channel: 'fetch' | 'xhr' | 'beacon' | 'websocket' | 'eventsource';
  method: string;
  url: string;
  body: string;
}>;

declare global {
  interface Window {
    __localDataNetworkAttempts: BrowserAttempt[];
    __localDataStorageAttempts: string[];
  }
}

function encodedForms(value: string) {
  const hexHash = createHash('sha256').update(value).digest('hex');
  const base64UrlHash = createHash('sha256').update(value).digest('base64url');
  return [
    value,
    encodeURI(value),
    encodeURIComponent(value),
    [...Buffer.from(value)].map((byte) => `%${byte.toString(16).padStart(2, '0')}`).join(''),
    Buffer.from(value).toString('base64'),
    hexHash,
    hexHash.slice(0, 32),
    base64UrlHash,
    base64UrlHash.slice(0, 32),
  ];
}

function decodedForms(value: string) {
  const forms = [value];
  for (let pass = 0; pass < 3; pass += 1) {
    const current = forms.at(-1) ?? '';
    const decoded = current.replace(/%([0-9a-f]{2})/gi, (_encoded, hex: string) => {
      const byte = Number.parseInt(hex, 16);
      return byte <= 0x7f ? String.fromCharCode(byte) : '';
    });
    if (decoded === current) break;
    forms.push(decoded);
  }
  return forms;
}

test('normalizes mixed and nested percent encoding without throwing on malformed input', () => {
  expect(decodedForms('l%2564-file')).toContain('ld-file');
  expect(decodedForms('bad%2')).toEqual(['bad%2']);
  expect(decodedForms('bad%2; l%64-file')).toContain('bad%2; ld-file');
  expect(decodedForms('bad%2; l%2564%ff-file')).toContain('bad%2; ld-file');
  expect(decodedForms('%ff%6c%64-file')).toContain('ld-file');
  expect(decodedForms('%c0%6c%64-file')).toContain('ld-file');
});

test('file selection without engine no-upload canary', async ({ page }, testInfo) => {
  const runId = randomUUID();
  const filenameToken = `ld-file-${runId}.csv`;
  const headerToken = `ld-column-${runId}`;
  const cellToken = `ld-cell-${runId}`;
  const fileBuffer = Buffer.from(`${headerToken},value\n${cellToken},ok\n`, 'utf8');
  const tokens = [
    filenameToken,
    headerToken,
    cellToken,
    fileBuffer.toString('utf8'),
  ].flatMap(encodedForms);
  const approvedDocumentPaths = [
    '/', '/workspace/', '/privacy/', '/licenses/',
    ...listToolDefinitions().map((tool) => tool.route),
  ];
  const staticRoot = resolve('out/_next/static');
  const staticAssetPaths = (await readdir(staticRoot, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => `/_next/static/${relative(staticRoot, resolve(entry.parentPath, entry.name)).replaceAll('\\', '/')}`);
  const observedRequests: Array<{ method: string; url: string; headers: string; body: string }> = [];
  const consoleMessages: string[] = [];
  const domStorageEvents: string[] = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOMStorage.enable');
  cdp.on('DOMStorage.domStorageItemAdded', (event) => {
    domStorageEvents.push(`added:${event.storageId.isLocalStorage}:${event.key}:${event.newValue}`);
  });
  cdp.on('DOMStorage.domStorageItemUpdated', (event) => {
    domStorageEvents.push(`updated:${event.storageId.isLocalStorage}:${event.key}:${event.newValue}`);
  });
  cdp.on('DOMStorage.domStorageItemRemoved', (event) => {
    domStorageEvents.push(`removed:${event.storageId.isLocalStorage}:${event.key}`);
  });

  page.on('console', (message) => consoleMessages.push(message.text()));
  page.on('request', (request) => {
    observedRequests.push({
      method: request.method(),
      url: request.url(),
      headers: JSON.stringify(request.headers()),
      body: request.postData() ?? '',
    });
  });

  await page.addInitScript(() => {
    const attempts: BrowserAttempt[] = [];
    const storageAttempts: string[] = [];
    Object.defineProperty(window, '__localDataNetworkAttempts', { value: attempts, configurable: false });
    Object.defineProperty(window, '__localDataStorageAttempts', { value: storageAttempts, configurable: false });
    const bodyText = (body: unknown) => typeof body === 'string' ? body : body == null ? '' : '[non-string-body]';
    const storedText = (value: unknown) => {
      if (typeof value === 'string') return value;
      try { return JSON.stringify(value); } catch { return '[non-serializable-value]'; }
    };

    const observeStorage = (storage: Storage, label: string) => new Proxy(storage, {
      set(target, property, value) {
        storageAttempts.push(`${label}:set:${String(property)}:${storedText(value)}`);
        return Reflect.set(target, property, value, target);
      },
      get(target, property) {
        const value = Reflect.get(target, property, target);
        if (property === 'setItem') {
          return (key: string, item: string) => {
            storageAttempts.push(`${label}:set:${key}:${item}`);
            target.setItem(key, item);
          };
        }
        if (property === 'removeItem') {
          return (key: string) => {
            storageAttempts.push(`${label}:remove:${key}`);
            target.removeItem(key);
          };
        }
        return typeof value === 'function' ? value.bind(target) : value;
      },
      defineProperty(target, property, descriptor) {
        storageAttempts.push(`${label}:define:${String(property)}:${storedText(descriptor.value)}`);
        return Reflect.defineProperty(target, property, descriptor);
      },
      deleteProperty(target, property) {
        storageAttempts.push(`${label}:delete:${String(property)}`);
        return Reflect.deleteProperty(target, property);
      },
    });
    Object.defineProperty(window, 'localStorage', { value: observeStorage(window.localStorage, 'localStorage') });
    Object.defineProperty(window, 'sessionStorage', { value: observeStorage(window.sessionStorage, 'sessionStorage') });
    const originalOpenDatabase = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (name: string, version?: number) {
      storageAttempts.push(`indexeddb:open:${name}:${version ?? ''}`);
      return version === undefined
        ? originalOpenDatabase.call(this, name)
        : originalOpenDatabase.call(this, name, version);
    };
    const originalPut = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value: unknown, key?: IDBValidKey) {
      storageAttempts.push(`indexeddb:put:${storedText(key)}:${storedText(value)}`);
      return Reflect.apply(originalPut, this, key === undefined ? [value] : [value, key]);
    };

    const originalFetch = window.fetch.bind(window);
    window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : undefined;
      attempts.push({
        channel: 'fetch',
        method: init?.method ?? request?.method ?? 'GET',
        url: typeof input === 'string' ? input : input instanceof URL ? input.href : input.url,
        body: bodyText(init?.body),
      });
      return originalFetch(input, init);
    }) as typeof window.fetch;

    const xhrMeta = new WeakMap<XMLHttpRequest, { method: string; url: string }>();
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method: string, url: string | URL, ...rest: unknown[]) {
      xhrMeta.set(this, { method, url: String(url) });
      return Reflect.apply(originalOpen, this, [method, url, ...rest]);
    };
    XMLHttpRequest.prototype.send = function (body?: Document | XMLHttpRequestBodyInit | null) {
      const meta = xhrMeta.get(this) ?? { method: 'GET', url: '' };
      attempts.push({ channel: 'xhr', ...meta, body: bodyText(body) });
      return originalSend.call(this, body);
    };

    const originalBeacon = navigator.sendBeacon.bind(navigator);
    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      value: (url: string | URL, data?: BodyInit | null) => {
        attempts.push({ channel: 'beacon', method: 'POST', url: String(url), body: bodyText(data) });
        return originalBeacon(url, data);
      },
    });

    window.WebSocket = new Proxy(window.WebSocket, {
      construct(target, args) {
        attempts.push({ channel: 'websocket', method: 'WEBSOCKET', url: String(args[0]), body: '' });
        return Reflect.construct(target, args);
      },
    });
    window.EventSource = new Proxy(window.EventSource, {
      construct(target, args) {
        attempts.push({ channel: 'eventsource', method: 'EVENTSOURCE', url: String(args[0]), body: '' });
        return Reflect.construct(target, args);
      },
    });
  });

  await page.goto('/');
  await page.getByLabel('Choose a file').setInputFiles({
    name: 'control.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('left,right\n1,2\n', 'utf8'),
  });
  await expect(page).toHaveURL(/\/workspace\/$/);
  await page.getByRole('button', { name: 'Reset workspace' }).click();
  await page.goto('/');
  const approvedQueryValues = [...new Set(observedRequests.flatMap((request) => {
    const url = new URL(request.url);
    return url.searchParams.has('_rsc') ? [url.searchParams.get('_rsc') ?? ''] : [];
  }).filter(Boolean))];
  const requestBoundary = { approvedQueryValues, documentPaths: approvedDocumentPaths, staticAssetPaths };

  await page.getByLabel('Choose a file').setInputFiles({
    name: filenameToken,
    mimeType: 'text/csv',
    buffer: fileBuffer,
  });

  await expect(page).toHaveURL(/\/workspace\/$/);
  await expect(page.getByText('Not available in this candidate', { exact: true })).toBeVisible();

  const readClientState = () => page.evaluate(async () => {
    const indexedDatabases = typeof indexedDB.databases === 'function'
      ? (await indexedDB.databases()).map((database) => database.name ?? '')
      : [];
    const opfsEntries: string[] = [];
    if (navigator.storage.getDirectory) {
      const root = await navigator.storage.getDirectory();
      for await (const name of root.keys()) opfsEntries.push(name);
    }
    return {
      url: location.href,
      cookies: document.cookie,
      localStorage: JSON.stringify({ ...localStorage }),
      sessionStorage: JSON.stringify({ ...sessionStorage }),
      indexedDatabases,
      opfsEntries,
      storageAttempts: window.__localDataStorageAttempts,
    };
  });
  const afterSelectionState = await readClientState();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('button', { name: 'Reset workspace' }).click();
  await expect(page.getByText('Choose the file again')).toBeVisible();

  const browserAttempts = await page.evaluate(() => window.__localDataNetworkAttempts);
  const serializedSurfaces = [
    page.url(),
    ...observedRequests.flatMap((request) => [request.url, request.headers, request.body]),
    ...browserAttempts.flatMap((attempt) => [attempt.url, attempt.body]),
    ...afterSelectionState.storageAttempts,
    ...domStorageEvents,
    ...consoleMessages,
  ];
  const normalizedSurfaces = serializedSurfaces.flatMap(decodedForms).join('\n');
  for (const token of tokens) expect(normalizedSurfaces).not.toContain(token);

  const origin = new URL(page.url()).origin;
  for (const request of observedRequests) {
    expect(assessFileSelectionRequest({
      method: request.method,
      url: request.url,
      hasBody: request.body.length > 0,
    }, origin, requestBoundary), `${request.method} ${request.url}`).toMatchObject({ allowed: true });
  }
  for (const attempt of browserAttempts) {
    expect(['beacon', 'websocket', 'eventsource']).not.toContain(attempt.channel);
    expect(assessFileSelectionRequest({
      method: attempt.method,
      url: new URL(attempt.url, origin).href,
      hasBody: attempt.body.length > 0,
    }, origin, requestBoundary), `${attempt.channel} ${attempt.method} ${attempt.url}`).toMatchObject({ allowed: true });
  }

  const afterResetState = await readClientState();
  for (const clientState of [afterSelectionState, afterResetState]) {
    const normalizedState = decodedForms(JSON.stringify(clientState)).join('\n');
    for (const token of tokens) expect(normalizedState).not.toContain(token);
    expect(clientState.cookies).toBe('');
    expect(clientState.localStorage).toBe('{}');
    expect(clientState.sessionStorage).toBe('{}');
    expect(clientState.indexedDatabases).toEqual([]);
    expect(clientState.opfsEntries).toEqual([]);
    expect(clientState.storageAttempts).toEqual([]);
  }
  expect(domStorageEvents).toEqual([]);

  const safeRequestEvidence = observedRequests.map((request) => {
    const url = new URL(request.url);
    return `${request.method} ${url.pathname}${url.search ? '?<framework-query>' : ''}`;
  }).join('\n');
  await testInfo.attach('file-selection-without-engine-request-list.txt', {
    body: safeRequestEvidence,
    contentType: 'text/plain',
  });
});
