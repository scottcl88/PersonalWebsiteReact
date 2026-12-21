// Post-build step: render each page's real content and its own head metadata into
// build/<route>/index.html, and refresh the shared shell (build/index.html) head.
// Titles, descriptions, images and structured data come from src/app/seo.ts, the same
// source the browser uses, so they cannot drift apart.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDir = path.join(root, 'build');
const ssrDir = path.join(root, '.ssr-build');

const entry = fs.readdirSync(ssrDir).find((f) => /^entry-server\.m?js$/.test(f));
if (!entry) throw new Error('SSR bundle not found in ' + ssrDir);
const mod = await import(pathToFileURL(path.join(ssrDir, entry)).href);
const { render, INDEXED_ROUTES, buildPageSchema, getCanonicalUrl, getFullTitle, getImageUrl, getPageMetadata, getRobots } = mod;

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function headBlock(route) {
  const meta = getPageMetadata(route);
  const title = getFullTitle(meta);
  const description = meta.description;
  const canonical = getCanonicalUrl(route);
  const image = getImageUrl(meta);
  const alt = meta.imageAlt || title;
  const lines = [
    '<title>' + esc(title) + '</title>',
    '<meta name="description" content="' + esc(description) + '" />',
    '<meta name="keywords" content="' + esc(meta.keywords || '') + '" />',
    '<meta name="robots" content="' + esc(getRobots(meta)) + '" />',
    '<link rel="canonical" href="' + esc(canonical) + '" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:title" content="' + esc(title) + '" />',
    '<meta property="og:description" content="' + esc(description) + '" />',
    '<meta property="og:url" content="' + esc(canonical) + '" />',
    '<meta property="og:image" content="' + esc(image) + '" />',
    '<meta property="og:image:alt" content="' + esc(alt) + '" />',
  ];
  if (meta.imageWidth && meta.imageHeight) {
    lines.push('<meta property="og:image:width" content="' + meta.imageWidth + '" />');
    lines.push('<meta property="og:image:height" content="' + meta.imageHeight + '" />');
  }
  lines.push(
    '<meta property="og:site_name" content="Scott Lewis" />',
    '<meta property="og:locale" content="en_US" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="' + esc(title) + '" />',
    '<meta name="twitter:description" content="' + esc(description) + '" />',
    '<meta name="twitter:image" content="' + esc(image) + '" />',
    '<meta name="twitter:image:alt" content="' + esc(alt) + '" />'
  );
  return lines.map((l) => '  ' + l).join('\n');
}

function applyHead(template, route) {
  let html = template
    .replace(/\s*<title>[\s\S]*?<\/title>/g, '')
    .replace(/\s*<link\s+rel="canonical"[^>]*>/g, '')
    .replace(/\s*<meta\s+(?:name|property)="(?:description|keywords|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/g, '');
  const viewport = html.match(/<meta name="viewport"[^>]*>/);
  if (!viewport) throw new Error('viewport meta not found');
  html = html.replace(viewport[0], viewport[0] + '\n' + headBlock(route));
  const schema = JSON.stringify(buildPageSchema(route)).replace(/</g, '\\u003c');
  const ld = /(<script type="application\/ld\+json" data-app-schema="true">)[\s\S]*?(<\/script>)/;
  if (!ld.test(html)) throw new Error('JSON-LD script not found');
  return html.replace(ld, (_m, a, b) => a + schema + b);
}

const templatePath = path.join(buildDir, 'index.html');
const template = fs.readFileSync(templatePath, 'utf8')
  .replace(/\b(href|src)=(["'])\.\/([^"']+)\2/g, '$1=$2/$3$2');

// 1. Shared shell (home, and the fallback for unknown URLs): head only, keeps the summary noscript.
fs.writeFileSync(templatePath, applyHead(template, '/'));

// 2. One file per indexed route with its real, rendered content, plus 404.html (noindex)
// for the host to serve on unknown URLs.
const NOT_FOUND_ROUTE = '/404';
const summary = [];
for (const route of [...INDEXED_ROUTES, NOT_FOUND_ROUTE]) {
  let body = '';
  try {
    body = render(route);
  } catch (error) {
    console.error('prerender: render failed for ' + route + ': ' + error.message);
    process.exitCode = 1;
    continue;
  }
  let html = applyHead(template, route);
  html = html.replace('<div id="root"></div>', '<div id="root">' + body + '</div>');
  html = html.replace(
    /<noscript>\s*<main>[\s\S]*?<\/main>\s*<\/noscript>/,
    '<noscript><p>This site uses JavaScript for its interactive features. The page content is included above.</p></noscript>'
  );
  if (route === NOT_FOUND_ROUTE) {
    fs.writeFileSync(path.join(buildDir, '404.html'), html);
  } else {
    const dir = path.join(buildDir, route.slice(1));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
  }
  const text = body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  summary.push({ route, title: getFullTitle(getPageMetadata(route)), bodyChars: text.length });
}

fs.rmSync(ssrDir, { recursive: true, force: true });
console.table(summary);
