import fs from 'fs';
import path from 'path';

const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

test('static HTML gives non-JavaScript crawlers real content', () => {
  const noscript = html.match(/<noscript>([\s\S]*?)<\/noscript>/)[1];
  expect(noscript).not.toMatch(/enable JavaScript to run this app/i);
  expect(noscript).toContain('Scott Lewis');
  expect(noscript).toContain('Durham, NC');
  expect(noscript).toContain('GitHub Copilot Business');
  for (const href of ['/portfolio', '/ai', '/resume', '/about', '/contact']) {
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
