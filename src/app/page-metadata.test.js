import fs from 'fs';
import path from 'path';
import { INDEXED_ROUTES, getPageMetadata, getFullTitle, buildPageSchema } from './seo';

const routes = ['/', ...INDEXED_ROUTES];

test('every page has a unique title, a unique description, and sensible lengths', () => {
  const titles = routes.map((r) => getFullTitle(getPageMetadata(r)));
  const descriptions = routes.map((r) => getPageMetadata(r).description);
  expect(new Set(titles).size).toBe(routes.length);
  expect(new Set(descriptions).size).toBe(routes.length);
  titles.forEach((t) => expect(t.length).toBeLessThanOrEqual(65));
  descriptions.forEach((d) => {
    expect(d.length).toBeGreaterThanOrEqual(90);
    expect(d.length).toBeLessThanOrEqual(165);
  });
});

test('every page has its own preview image that exists and is 1200x630', () => {
  const images = routes.map((r) => getPageMetadata(r).image);
  expect(new Set(images).size).toBe(routes.length);
  for (const r of routes) {
    const meta = getPageMetadata(r);
    expect(meta.imageWidth).toBe(1200);
    expect(meta.imageHeight).toBe(630);
    const file = path.resolve(process.cwd(), 'public' + meta.image);
    expect(fs.existsSync(file)).toBe(true);
    const header = fs.readFileSync(file).subarray(16, 24);
    expect([header.readUInt32BE(0), header.readUInt32BE(4)]).toEqual([1200, 630]);
  }
});

test('page structured data has the right type and canonical URL per page and no email', () => {
  expect(buildPageSchema('/')['@type']).toBe('WebSite');
  expect(buildPageSchema('/contact')['@type']).toBe('ContactPage');
  expect(buildPageSchema('/resume')['@type']).toBe('ProfilePage');
  expect(buildPageSchema('/about')['@type']).toBe('ProfilePage');
  for (const r of ['/ai', '/portfolio']) {
    const schema = buildPageSchema(r);
    expect(schema['@type']).toBe('WebPage');
    expect(schema.url).toBe('https://www.scottcl.com' + r);
  }
  expect(JSON.stringify(routes.map(buildPageSchema))).not.toContain('@outlook');
});
