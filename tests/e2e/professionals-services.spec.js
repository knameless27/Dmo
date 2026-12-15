const { test, expect } = require('@playwright/test');

test('professionals and services can be managed and associated', async ({ page }) => {
  const consoleErrors = [];
  const networkErrors = [];
  const networkFailures = [];
  const waitForMutation = (method, path) => page.waitForResponse(response =>
    response.request().method() === method && response.url().includes(path)
  );
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) networkErrors.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', request => {
    networkFailures.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText || 'unknown'}`);
  });

  await page.goto('/login');
  await page.fill('input[name="email"]', 'browser-test@example.test');
  await page.fill('input[name="password"]', 'BrowserPassword1');
  const loginResponse = waitForMutation('POST', '/api/login');
  await page.getByRole('button', { name: 'Login' }).click();
  expect((await loginResponse).status()).toBe(200);
  await expect(page).toHaveURL(/\/book_appointment$/);

  const suffix = Date.now();
  const serviceName = `Servicio PW ${suffix}`;
  const professionalName = `Profesional PW ${suffix}`;

  await page.goto('/ortho/services');
  await expect(page.getByRole('heading', { name: 'Servicios' })).toBeVisible();
  await page.getByRole('button', { name: 'Nuevo servicio' }).click();
  expect(await page.locator('form').evaluate(form => form.checkValidity())).toBe(false);
  await page.getByLabel('Nombre', { exact: true }).fill(serviceName);
  await page.getByLabel('Duración en minutos').fill('45');
  await page.getByLabel('Precio administrativo').fill('125.50');
  const serviceCreate = waitForMutation('POST', '/api/ortho/services');
  await page.getByRole('button', { name: 'Guardar servicio' }).click();
  expect((await serviceCreate).status()).toBe(201);
  let serviceRow = page.locator('.resource-card').filter({ hasText: serviceName });
  await expect(serviceRow).toContainText('45 minutos');
  await expect(serviceRow).toContainText('125,50');

  await page.goto('/ortho/professionals');
  await expect(page.getByRole('heading', { name: 'Profesionales' })).toBeVisible();
  await page.getByRole('button', { name: 'Nuevo profesional' }).click();
  expect(await page.locator('form').evaluate(form => form.checkValidity())).toBe(false);
  await page.getByLabel('Nombre completo').fill(professionalName);
  await page.getByLabel('Especialidad').fill('Ortodoncia');
  await page.locator('select[name="service_ids"]').selectOption({ label: `${serviceName} · 45 min` });
  await page.getByRole('button', { name: 'Agregar horario' }).click();
  const professionalCreate = waitForMutation('POST', '/api/ortho/professionals');
  await page.getByRole('button', { name: 'Guardar profesional' }).click();
  expect((await professionalCreate).status()).toBe(201);
  let professionalRow = page.locator('.resource-card').filter({ hasText: professionalName });
  await expect(professionalRow).toContainText(serviceName);

  await professionalRow.getByRole('button', { name: 'Editar' }).click();
  await page.getByLabel('Perfil o descripción').fill('Perfil de prueba actualizado.');
  const professionalUpdate = waitForMutation('PUT', '/api/ortho/professionals/');
  await page.getByRole('button', { name: 'Guardar profesional' }).click();
  expect((await professionalUpdate).status()).toBe(200);
  await professionalRow.getByRole('button', { name: professionalName }).click();
  await expect(page.getByText('Perfil de prueba actualizado.')).toBeVisible();

  await page.goto('/ortho/services');
  serviceRow = page.locator('.resource-card').filter({ hasText: serviceName });
  await serviceRow.getByRole('button', { name: 'Editar' }).click();
  await page.locator('select[name="professional_ids"]').selectOption({ label: `${professionalName} · Ortodoncia` });
  const serviceUpdate = waitForMutation('PUT', '/api/ortho/services/');
  await page.getByRole('button', { name: 'Guardar servicio' }).click();
  expect((await serviceUpdate).status()).toBe(200);
  await expect(serviceRow).toContainText(professionalName);

  await serviceRow.getByRole('button', { name: 'Desactivar' }).click();
  await page.getByRole('heading', { name: 'Desactivar servicio' }).waitFor();
  const serviceDeactivate = waitForMutation('PATCH', '/api/ortho/services/');
  await page.getByRole('button', { name: 'Confirmar' }).click();
  expect((await serviceDeactivate).status()).toBe(200);
  await expect(serviceRow).toContainText('Inactivo');
  await serviceRow.getByRole('button', { name: 'Activar' }).click();
  const serviceActivate = waitForMutation('PATCH', '/api/ortho/services/');
  await page.getByRole('button', { name: 'Confirmar' }).click();
  expect((await serviceActivate).status()).toBe(200);
  await expect(serviceRow).toContainText('Activo');

  await page.goto('/ortho/professionals');
  professionalRow = page.locator('.resource-card').filter({ hasText: professionalName });
  await professionalRow.getByRole('button', { name: 'Desactivar' }).click();
  const professionalDeactivate = waitForMutation('PATCH', '/api/ortho/professionals/');
  await page.getByRole('button', { name: 'Confirmar' }).click();
  expect((await professionalDeactivate).status()).toBe(200);
  await expect(professionalRow).toContainText('Inactivo');

  expect(consoleErrors).toEqual([]);
  expect(networkErrors).toEqual([]);
  expect(networkFailures).toEqual([]);
});
