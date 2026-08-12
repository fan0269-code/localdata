export type FileSelectionRequest = Readonly<{
  method: string;
  url: string;
  hasBody: boolean;
}>;

export type NetworkAssessment = Readonly<{
  allowed: boolean;
  reason:
    | 'approved-static-same-origin'
    | 'external-origin'
    | 'unapproved-method'
    | 'request-body'
    | 'unapproved-query'
    | 'unapproved-path';
}>;

export type StaticRequestBoundary = Readonly<{
  documentPaths: readonly string[];
  staticAssetPaths: readonly string[];
  approvedQueryValues: readonly string[];
}>;

const engineOrEgressPath = /(?:^|[./_-])(?:api|duckdb|engine|worker|sqlite|telemetry|upload|wasm)(?:[./_-]|$)/i;

function hasApprovedQuery(url: URL, approvedQueryValues: ReadonlySet<string>) {
  if (url.search === '') return true;
  const keys = [...url.searchParams.keys()];
  const frameworkToken = url.searchParams.get('_rsc') ?? '';
  return keys.length === 1
    && keys[0] === '_rsc'
    && approvedQueryValues.has(frameworkToken);
}

function normalizedDocumentPath(pathname: string) {
  if (pathname === '/') return '/';
  const nextPayload = /^(.*\/)__next(?:[.!][^/]*)?\.txt$/.exec(pathname);
  if (nextPayload) return nextPayload[1] || '/';
  if (pathname.endsWith('/index.txt')) return pathname.slice(0, -'index.txt'.length);
  const withoutTextSuffix = pathname.endsWith('.txt') ? pathname.slice(0, -4) : pathname;
  return `${withoutTextSuffix.replace(/\/$/, '')}/`;
}

function isApprovedStaticPath(
  pathname: string,
  approvedDocumentPaths: ReadonlySet<string>,
  approvedStaticAssetPaths: ReadonlySet<string>,
) {
  if (pathname.startsWith('/_next/static/')) return approvedStaticAssetPaths.has(pathname);
  return approvedDocumentPaths.has(normalizedDocumentPath(pathname));
}

export function assessFileSelectionRequest(
  request: FileSelectionRequest,
  approvedOrigin: string,
  boundary: StaticRequestBoundary = {
    documentPaths: ['/', '/workspace/'],
    staticAssetPaths: [],
    approvedQueryValues: [],
  },
): NetworkAssessment {
  const url = new URL(request.url);
  const approvedDocumentPaths = new Set(boundary.documentPaths.map(normalizedDocumentPath));
  const approvedStaticAssetPaths = new Set(boundary.staticAssetPaths);
  const approvedQueryValues = new Set(boundary.approvedQueryValues);
  if (url.origin !== new URL(approvedOrigin).origin) return { allowed: false, reason: 'external-origin' };
  if (request.method !== 'GET' && request.method !== 'HEAD') return { allowed: false, reason: 'unapproved-method' };
  if (request.hasBody) return { allowed: false, reason: 'request-body' };
  if (!hasApprovedQuery(url, approvedQueryValues)) {
    return { allowed: false, reason: 'unapproved-query' };
  }
  if (
    engineOrEgressPath.test(url.pathname)
    || !isApprovedStaticPath(url.pathname, approvedDocumentPaths, approvedStaticAssetPaths)
  ) {
    return { allowed: false, reason: 'unapproved-path' };
  }
  return { allowed: true, reason: 'approved-static-same-origin' };
}
