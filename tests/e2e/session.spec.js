const { test, expect } = require('@playwright/test');

test('protected route redirects and login works', async ({ page }) => {
  const consoleErrors = [];
  const networkErrors = [];
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) networkErrors.push(`${response.status()} ${response.url()}`);
  });

  await page.goto('/book_appointment');
  await expect(page).toHaveURL(/\/login$/);

  await page.fill('input[name="email"]', 'browser-test@example.test');
  await page.fill('input[name="password"]', 'BrowserPassword1');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/\/book_appointment$/, { timeout: 15000 });
  await expect(page.getByText('Negocio activo')).toBeVisible();

  await page.goto('/book_appointment');
  await expect(page).toHaveURL(/\/book_appointment$/);

  await page.evaluate(() => localStorage.clear());
  await page.context().clearCookies();
  await page.goto('/book_appointment');
  await expect(page).toHaveURL(/\/login$/);

  expect(consoleErrors).toEqual([]);
  expect(networkErrors).toEqual([]);
});
