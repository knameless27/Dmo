const { test, expect } = require('@playwright/test');

async function openClinical(page, path) {
  const baseURL = process.env.E2E_BASE_URL || 'http://localhost:8080';
  await page.context().addCookies([{ name: 'lumii_token', value: 'test-session', url: baseURL }]);
  await page.addInitScript(() => localStorage.setItem('active_business_id', 'e2e-demo-business'));
  await page.goto(path);
}

test('clinical visit stores a visit and procedure in the isolated demo repository', async ({ page }) => {
  await openClinical(page, '/ortho/encounters');
  await expect(page.getByRole('heading', { name: 'Visitas clínicas' })).toBeVisible();
  await page.getByRole('button', { name: 'Nueva visita' }).click();
  await page.getByLabel('Paciente').selectOption('demo-patient-1');
  await page.getByLabel('Profesional').selectOption('demo-professional-1');
  await page.getByLabel('Motivo').fill('Control de demostración');
  await page.getByLabel('Notas clínicas').fill('Hallazgo de prueba local');
  await page.getByLabel('Valoración odontológica').check();
  await page.getByRole('button', { name: 'Guardar visita' }).click();
  await expect(page.getByText('Control de demostración')).toBeVisible();
  await expect(page.getByText('Valoración odontológica').first()).toBeVisible();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('lumii:clinical-demo:v1:e2e-demo-business')));
  expect(stored.encounters).toHaveLength(1);
});

test('clinical procedure editor validates and persists demo catalog data', async ({ page }) => {
  await openClinical(page, '/ortho/procedures');
  await page.getByRole('button', { name: 'Nuevo procedimiento' }).click();
  await page.getByLabel('Nombre').fill('Procedimiento QA');
  await page.getByLabel('Descripción').fill('Registro local');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('heading', { name: 'Procedimiento QA' })).toBeVisible();
});
