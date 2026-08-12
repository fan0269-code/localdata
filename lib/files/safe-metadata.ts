export type SafeFileMetadata = Readonly<{
  displayName: string;
  sizeBytes: number;
  mimeType: string;
}>;

export function safeDisplayName(name: string) {
  const basename = name.split(/[\\/]/).at(-1)?.trim();
  return basename || 'Selected file';
}

export function toSafeFileMetadata(file: File): SafeFileMetadata {
  const normalizedMime = file.type.toLowerCase();
  const mimeType = /^(?:text\/(?:csv|tab-separated-values|plain)|application\/(?:csv|json|x-ndjson|vnd\.apache\.parquet|x-parquet|vnd\.sqlite3|x-sqlite3|octet-stream))$/.test(normalizedMime)
    ? normalizedMime
    : 'unknown';
  return {
    displayName: safeDisplayName(file.name),
    sizeBytes: file.size,
    mimeType,
  };
}
