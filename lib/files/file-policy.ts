export type SingleFileSelection =
  | Readonly<{ ok: true; file: File }>
  | Readonly<{
    ok: false;
    code: 'NO_FILE_SELECTED' | 'MULTIPLE_FILES_NOT_ALLOWED';
    message: string;
  }>;

export function selectSingleFile(files: Iterable<File>): SingleFileSelection {
  const selected = Array.from(files);
  if (selected.length === 0) {
    return { ok: false, code: 'NO_FILE_SELECTED', message: 'Choose a file.' };
  }
  if (selected.length > 1) {
    return { ok: false, code: 'MULTIPLE_FILES_NOT_ALLOWED', message: 'Choose one file only.' };
  }
  return { ok: true, file: selected[0] };
}
