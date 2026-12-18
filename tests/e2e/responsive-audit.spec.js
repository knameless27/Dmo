const { test, expect } = require('@playwright/test');

const widths = [360, 375, 390, 430, 768, 1024, 1280, 1440];
const routes = [
  '/', '/login', '/book_appointment', '/ortho/dashboard', '/ortho/patients', '/ortho/professionals',
  '/ortho/services', '/ortho/agenda', '/ortho/treatments', '/ortho/treatments/demo',
  '/ortho/encounters', '/ortho/procedures', '/ortho/consents', '/forbidden',
];

for (const width of widths) {
  test(`no document-level horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.context().addCookies([{ name: 'lumii_token', value: 'responsive-audit', url: process.env.E2E_BASE_URL || 'http://localhost:8080' }]);
    await page.addInitScript(() => localStorage.setItem('active_business_id', 'responsive-audit'));
    await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: [] }) }));
    for (const route of routes) {
      await page.goto(route);
      await page.waitForTimeout(100);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} overflows at ${width}px`).toBeLessThanOrEqual(1);
    }
  });
}
