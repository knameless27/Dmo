const { test, expect } = require('@playwright/test');

const fixture = {
  email: 'treatments-owner@example.test',
  password: 'Password123!',
  patient: 'Treatments E2E Patient',
  professional: 'Treatments E2E Professional',
  service: 'Treatments E2E Service',
};

function futureLocalDate(offset) {
  const bogotaNow = new Date(Date.now() - 5 * 60 * 60 * 1000);
  bogotaNow.setUTCDate(bogotaNow.getUTCDate() + offset);
  return bogotaNow.toISOString().slice(0, 10);
}

async function signIn(page) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(fixture.email);
  await page.locator('input[name="password"]').fill(fixture.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/book_appointment$/, { timeout: 15000 });
}

async function createTreatment(page, name) {
  await page.goto('/ortho/treatments');
  await expect(page.getByRole('heading', { name: 'Tratamientos' })).toBeVisible();
  await page.getByRole('button', { name: 'Nuevo tratamiento' }).click();
  await page.getByLabel('Paciente').selectOption({ label: fixture.patient });
  await page.getByLabel('Profesional responsable').selectOption({ label: fixture.professional });
  await page.getByLabel('Nombre o tipo de tratamiento').fill(name);
  await page.getByLabel('Descripción administrativa').fill('Seguimiento administrativo de prueba');
  await page.getByLabel('Costo administrativo').fill('1450.75');
  const responsePromise = page.waitForResponse((response) =>
    response.request().method() === 'POST' &&
    new URL(response.url()).pathname.endsWith('/api/ortho/treatments')
  );
  await page.getByRole('button', { name: 'Crear tratamiento' }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(201);
  await expect(page).toHaveURL(/\/ortho\/treatments\/\d+$/);
  await expect(page.getByRole('heading', { name })).toBeVisible();
  return (await response.json()).data;
}

async function activateTreatment(page) {
  await page.getByRole('button', { name: 'Iniciar tratamiento' }).click();
  await page.getByRole('button', { name: 'Confirmar', exact: true }).click();
  await expect(page.locator('.status-pill').first()).toHaveText('Activo');
}

async function createReservedControl(page, date) {
  await page.getByRole('button', { name: 'Nuevo control' }).click();
  await page.getByLabel('Profesional responsable').selectOption({ label: fixture.professional });
  await page.getByLabel('Fecha y hora').fill(`${date}T10:00`);
  await page.getByLabel('Reservar una nueva cita explícitamente').check();
  const serviceOption = page.getByLabel('Servicio', { exact: true }).locator('option').filter({ hasText: fixture.service });
  await page.getByLabel('Servicio', { exact: true }).selectOption(await serviceOption.getAttribute('value'));
  await page.getByLabel('Observaciones administrativas').fill('Control de seguimiento');
  const responsePromise = page.waitForResponse((response) =>
    response.request().method() === 'POST' &&
    new URL(response.url()).pathname.match(/\/api\/ortho\/treatments\/\d+\/controls$/)
  );
  await page.getByRole('button', { name: 'Crear control' }).click();
  return responsePromise;
}

test('desktop and mobile can create, edit and associate a treatment control with Agenda', async ({ page }) => {
  await signIn(page);
  const name = `Ortodoncia E2E ${Date.now()}`;
  const treatment = await createTreatment(page, name);

  await page.getByRole('button', { name: 'Editar', exact: true }).click();
  await page.getByLabel('Nombre o tipo', { exact: true }).fill(`${name} actualizada`);
  const update = page.waitForResponse((response) =>
    response.request().method() === 'PUT' &&
    new URL(response.url()).pathname.endsWith(`/api/ortho/treatments/${treatment.id}`)
  );
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  expect((await update).ok()).toBe(true);
  await expect(page.getByRole('heading', { name: `${name} actualizada` })).toBeVisible();

  await activateTreatment(page);
  const date = futureLocalDate(test.info().project.name === 'desktop' ? 10 : 11);
  const controlResponse = await createReservedControl(page, date);
  expect(controlResponse.status()).toBe(201);
  await expect(page.getByText(/Cita #\d+/)).toBeVisible();

  const complete = page.waitForResponse((response) =>
    response.request().method() === 'PATCH' &&
    new URL(response.url()).pathname.match(/\/api\/ortho\/treatments\/\d+\/controls\/\d+\/status$/)
  );
  await page.getByRole('button', { name: 'Completar', exact: true }).click();
  expect((await complete).ok()).toBe(true);
  await expect(page.locator('.status-pill').filter({ hasText: 'Realizado' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Historial administrativo' })).toBeVisible();
  await expect(page.getByText('Estado del control sincronizado con Agenda')).toBeVisible();

  await page.goto('/ortho/patients');
  await page.getByRole('button', { name: fixture.patient }).click();
  await expect(page.getByRole('heading', { name: 'Tratamientos activos' })).toBeVisible();
  await expect(page.getByRole('link', { name: `${name} actualizada` })).toBeVisible();
});

test('overlapping control reservation is rejected and shown to the user', async ({ page }, testInfo) => {
  await signIn(page);
  const suffix = `${testInfo.project.name}-${Date.now()}`;
  await createTreatment(page, `Conflicto A ${suffix}`);
  await activateTreatment(page);
  const date = futureLocalDate(testInfo.project.name === 'desktop' ? 24 : 25);
  const firstReservation = await createReservedControl(page, date);
  expect(firstReservation.status()).toBe(201);
  await expect(page.getByText(/Cita #\d+/)).toBeVisible();

  await createTreatment(page, `Conflicto B ${suffix}`);
  await activateTreatment(page);
  const secondReservation = await createReservedControl(page, date);
  expect(secondReservation.status()).toBe(409);
  await expect(page.getByRole('alert')).toContainText(/\S+/);
  await expect(page.getByRole('heading', { name: 'Nuevo control' })).toBeVisible();
});
