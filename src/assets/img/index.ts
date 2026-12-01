// Centralized static asset registry.
// Resolves image asset paths (relative to this directory) to their hashed
// production URLs at build time via Vite's import.meta.glob.
const images = import.meta.glob('./**/*.{png,svg,jpg,jpeg,gif,webp,ico}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

export function img(path: string): string {
  const url = images[path];
  if (!url) {
    throw new Error(`Unknown asset path: ${path}`);
  }
  return url;
}
