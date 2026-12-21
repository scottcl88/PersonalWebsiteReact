import fs from 'fs';
import path from 'path';
import { INDEXED_ROUTES, getCanonicalUrl } from './seo';

const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

test('static HTML gives non-JavaScript crawlers real content', () => {
  const noscript = html.match(/<noscript>(\s*<main>[\s\S]*?<\/main>\s*)<\/noscript>/)[1];
  expect(noscript).not.toMatch(/enable JavaScript to run this app/i);
  expect(noscript).toContain('Scott Lewis');
  expect(noscript).toContain('Durham, NC');
  expect(noscript).toContain('GitHub Copilot Business');
  for (const href of ['/portfolio', '/ai', '/resume', '/about', '/contact', '/schedule']) {
    expect(noscript).toContain('href="' + href + '"');
  }
  expect(noscript.length).toBeGreaterThan(1500);
});

test('static HTML includes valid Person/WebSite JSON-LD that the app can update in place', () => {
  const match = html.match(/<script type="application\/ld\+json" data-app-schema="true">([\s\S]*?)<\/script>/);
  expect(match).not.toBeNull();
  const data = JSON.parse(match[1]);
  expect(data['@type']).toBe('WebSite');
  expect(data.author['@type']).toBe('Person');
  expect(data.author.sameAs).toEqual(expect.arrayContaining([
    'https://www.linkedin.com/in/sclewis1',
    'https://github.com/scottcl88',
  ]));
  expect(data.author.address.addressLocality).toBe('Durham');
  expect((html.match(/application\/ld\+json/g) || []).length).toBe(1);
});

test('machine-readable files do not publish an email address', () => {
  const llms = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf8');
  expect(llms).not.toMatch(/[A-Za-z0-9._-]+@[A-Za-z0-9.-]+/);
  const seo = fs.readFileSync(path.resolve(process.cwd(), 'src/app/seo.ts'), 'utf8');
  expect(seo).not.toMatch(/email:/);
  expect(html).not.toMatch(/"email"/);
});

test('Google Tag Manager is installed after the CSP and the CSP allows it', () => {
  expect(html).toContain("'GTM-5QMSKFR9'");
  expect(html).toContain('https://www.googletagmanager.com/ns.html?id=GTM-5QMSKFR9');
  const cspMeta = html.match(/Content-Security-Policy"\s+content="([^"]*)"/)[1];
  const directive = (name) => cspMeta.split(';').map((d) => d.trim()).find((d) => d.startsWith(name + ' ')) || '';
  expect(directive('script-src')).toContain('https://*.googletagmanager.com');
  expect(directive('img-src')).toContain('https://*.google-analytics.com');
  expect(directive('connect-src')).toContain('https://*.google-analytics.com');
  expect(directive('connect-src')).toContain('https://us-central1-nichecloud-email-services.cloudfunctions.net');
  expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('googletagmanager.com/gtm.js'));
});

test('the sitemap lists every indexed page', () => {
  const sitemap = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
  expect(listed).toEqual(['/', ...INDEXED_ROUTES].map((r) => getCanonicalUrl(r)).sort());
});

test('the page keeps query strings and fragments, and loads reCAPTCHA only on form pages', () => {
  expect(html).not.toContain('replaceState');
  expect(html).not.toContain('recaptcha/api.js');
});
