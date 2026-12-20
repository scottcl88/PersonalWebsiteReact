import { test, expect } from '@playwright/test';

// Main routes and their expected document titles.
const routes = [
  { path: '/', title: /Scott Lewis/ },
  { path: '/portfolio', title: /Portfolio/ },
  { path: '/about', title: /About/ },
  { path: '/resume', title: /Resume/ },
  { path: '/contact', title: /Contact/ },
  { path: '/ai', title: /AI at Scale/ },
  { path: '/schedule', title: /Schedule with Me/ },
];

test.describe('scottcl.com smoke', () => {
  for (const r of routes) {
    test(`${r.path} loads with the expected title`, async ({ page }) => {
      await page.goto(r.path);
      await expect(page).toHaveTitle(r.title);
    });
  }

  test('home renders the hero heading', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Scott Lewis' })).toBeVisible();
  });

  test('portfolio lists a known case study', async ({ page }) => {
    await page.goto('/portfolio');
    await expect(page.getByRole('heading', { name: 'License Plate Mania' })).toBeVisible();
  });

  test('contact page renders the message form', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.locator('#name')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('unknown route shows the 404 page', async ({ page }) => {
    await page.goto('/definitely-not-a-page');
    await expect(page.getByText('Page not found')).toBeVisible();
  });

  test('primary nav navigates between pages', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Work', exact: true }).click();
    await expect(page).toHaveURL(/\/portfolio/);
  });
});
