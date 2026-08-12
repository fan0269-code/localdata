export function safeFileName(name: string) {
  return name.split(/[\\/]/).at(-1) ?? name;
}
