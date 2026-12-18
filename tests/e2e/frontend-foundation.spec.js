const { test, expect } = require('@playwright/test');

test('public login has accessible Spanish fields and no public account registration', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  await expect(page.getByLabel('Correo electrónico')).toBeVisible();
  await expect(page.getByLabel('Contraseña')).toBeVisible();
  await expect(page.getByText(/registr/i)).toHaveCount(0);
  await page.goto('/book_appointment');
  await expect(page.getByText(/Registro y solicitud de cita/i)).toHaveCount(0);
  await expect(page.getByText(/registr/i)).toHaveCount(0);
});

test('forbidden API responses route to the access denied page', async ({ page }) => {
  await page.context().addCookies([{ name: 'lumii_token', value: 'forbidden-session', url: process.env.E2E_BASE_URL || 'http://localhost:8080' }]);
  await page.route('**/api/businesses', route => route.fulfill({ status: 403, contentType: 'application/json', body: '{"message":"Forbidden"}' }));
  await page.goto('/');
  await expect(page).toHaveURL(/\/forbidden$/);
  await expect(page.getByRole('heading', { name: /sin permiso|acceso denegado/i })).toBeVisible();
});

test('registration endpoint is not exposed by the frontend', async ({ page }) => {
  await page.goto('/register');
  await expect(page).toHaveURL(/\/register$/);
  await expect(page.getByText(/registro|crear cuenta/i)).toHaveCount(0);
});

test('authenticated user without a clinic can create the first clinic and continue with its context', async ({ page }) => {
  let clinicCreated = false;
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/login')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: { token: 'onboarding-token', user: { id: 7, name: 'Owner' } } }) });
    }
    if (url.pathname.endsWith('/businesses') && route.request().method() === 'GET') {
      const businesses = clinicCreated ? [{ id: 19, name: 'Clínica de prueba', slug: 'clinica-de-prueba', timezone: 'America/Bogota', pivot: { role: 'business_owner', status: 'active' } }] : [];
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: businesses }) });
    }
    if (url.pathname.endsWith('/businesses') && route.request().method() === 'POST') {
      clinicCreated = true;
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: { id: 19, name: 'Clínica de prueba', slug: 'clinica-de-prueba' } }) });
    }
    if (url.pathname.endsWith('/dashboard')) {
      expect(route.request().headers()['x-business-id']).toBe('19');
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: { role: 'business_owner', metrics: { appointmentsToday: 0, appointmentsThisWeek: 0, patients: 0, completedThisWeek: 0 }, upcoming: [] } }) });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"success","data":[]}' });
  });

  await page.goto('/login');
  await page.fill('input[name="email"]', 'owner@example.test');
  await page.fill('input[name="password"]', 'OwnerPassword1');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page).toHaveURL(/\/onboarding\/clinic$/);
  await page.getByLabel('Nombre de la clínica').fill('Clínica de prueba');
  await page.getByRole('button', { name: 'Crear clínica' }).click();
  await expect(page).toHaveURL(/\/ortho\/dashboard$/);
  await expect(page.getByText('0', { exact: true }).first()).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('active_business_id'))).toBe('19');
});

test('mobile navigation opens and navigates to login', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.context().addCookies([{ name: 'lumii_token', value: 'mobile-session', url: process.env.E2E_BASE_URL || 'http://localhost:8080' }]);
  await page.addInitScript(() => localStorage.setItem('active_business_id', 'mobile-demo'));
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Navegación' });
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cerrar' })).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('link', { name: 'Pacientes' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/ortho\/patients$/);
});
