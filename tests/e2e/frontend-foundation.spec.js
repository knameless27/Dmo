const { test, expect } = require('@playwright/test');

test('public login has accessible Spanish fields and no public account registration', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  await expect(page.getByLabel('Correo electrónico')).toBeVisible();
  await expect(page.getByLabel('Contraseña')).toBeVisible();
  await expect(page.getByText(/registr/i)).toHaveCount(0);
});

test('mobile navigation opens and navigates to login', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.context().addCookies([{ name: 'dmo_token', value: 'mobile-session', url: process.env.E2E_BASE_URL || 'http://localhost:8080' }]);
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
