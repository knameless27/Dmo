const { test, expect } = require('@playwright/test');

test('protected route redirects and login works', async ({ page }) => {
  const consoleErrors = [];
  const networkErrors = [];
  const networkFailures = [];
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) networkErrors.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', request => {
    networkFailures.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText || 'unknown'}`);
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
  expect(networkFailures).toEqual([]);
});

test('patient management route validates and opens create form', async ({ page }) => {
  const consoleErrors = [];
  const networkErrors = [];
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) networkErrors.push(`${response.status()} ${response.url()}`);
  });

  await page.goto('/login');
  await page.fill('input[name="email"]', 'browser-test@example.test');
  await page.fill('input[name="password"]', 'BrowserPassword1');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/book_appointment$/);

  await page.goto('/ortho/patients');
  await expect(page.getByRole('heading', { name: 'Pacientes' })).toBeVisible();
  await page.getByRole('button', { name: 'Nuevo paciente' }).click();
  await expect(page.getByRole('heading', { name: 'Nuevo paciente' })).toBeVisible();

  expect(await page.locator('form').evaluate(form => form.checkValidity())).toBe(false);

  await page.getByLabel('Nombre').fill('Paciente');
  await page.getByLabel('Apellido').fill('Prueba');
  const identificationNumber = `PW-${Date.now()}`;
  await page.getByLabel('Número identificación').fill(identificationNumber);
  await page.getByRole('button', { name: 'Guardar' }).click();
  const patientRow = page.locator('.patient-row').filter({ hasText: identificationNumber });
  await expect(patientRow).toContainText('Paciente Prueba', { timeout: 10000 });
  await patientRow.getByRole('button', { name: 'Editar' }).click();
  await page.getByLabel('Apellido').fill('Actualizado');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(patientRow).toContainText('Paciente Actualizado', { timeout: 10000 });
  expect(consoleErrors).toEqual([]);
  expect(networkErrors).toEqual([]);
});
