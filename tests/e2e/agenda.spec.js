const { test, expect } = require('@playwright/test');

const fixture = {
  email: 'agenda-owner@example.test',
  password: 'Password123!',
  patient: 'Agenda Test Patient',
  professional: 'Agenda Test Professional',
  service: 'Agenda Test Service',
};

const dateAfter = (date, offset = 1) => {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + offset);
  return next.toISOString().slice(0, 10);
};

async function signInAndOpenAgenda(page) {
  await page.goto('/login');
  await page.locator('input[name="email"]').fill(fixture.email);
  await page.locator('input[name="password"]').fill(fixture.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/book_appointment$/, { timeout: 15000 });
  await page.goto('/ortho/agenda');
  await expect(page.getByRole('heading', { name: 'Agenda' })).toBeVisible();
  await expect(page.locator('.agenda-filters')).toBeVisible();
  if (page.viewportSize().width <= 700) {
    await expect(page.locator('.agenda-mobile-day')).toBeVisible();
    await expect(page.locator('.calendar-panel')).toBeHidden();
  } else {
    await expect(page.locator('.calendar-panel')).toBeVisible();
    await expect(page.locator('.agenda-mobile-day')).toBeHidden();
  }
}

async function selectFixtureResources(page) {
  const patientSearch = page.waitForResponse((response) =>
    response.url().includes('/api/ortho/patients') &&
    new URL(response.url()).searchParams.get('search') === fixture.patient
  );
  await page.getByLabel('Buscar paciente').fill(fixture.patient);
  expect((await patientSearch).ok()).toBe(true);
  const patientOption = page.locator('select[aria-label="Paciente"] option').filter({ hasText: fixture.patient });
  await expect(patientOption).toHaveCount(1, { timeout: 10000 });
  await page.getByLabel('Paciente', { exact: true }).selectOption(await patientOption.getAttribute('value'));

  const professionalOption = page.locator('select[aria-label="Profesional"] option').filter({ hasText: fixture.professional }).first();
  await expect(professionalOption).toHaveCount(1, { timeout: 10000 });
  await page.getByLabel('Profesional', { exact: true }).selectOption(await professionalOption.getAttribute('value'));

  const serviceOption = page.locator('select[aria-label="Servicio"] option').filter({ hasText: fixture.service }).first();
  await expect(serviceOption).toHaveCount(1, { timeout: 10000 });
  await page.getByLabel('Servicio', { exact: true }).selectOption(await serviceOption.getAttribute('value'));
  await expect(page.getByLabel('Duración en minutos')).toHaveValue(/^\d+$/);
}

async function chooseAvailableDate(page, fromDate) {
  const dateInput = page.getByLabel('Fecha de la cita');
  const slotSelect = page.getByLabel('Horario disponible');
  for (let offset = 0; offset < 60; offset += 1) {
    const date = dateAfter(fromDate, offset);
    const slotResponse = page.waitForResponse((response) =>
      response.url().includes('/api/ortho/availability/slots') &&
      new URL(response.url()).searchParams.get('date') === date
    );
    await dateInput.fill(date);
    const response = await slotResponse;
    if (!response.ok()) continue;
    const body = await response.json();
    const slots = body.data?.data || body.data || [];
    if (!Array.isArray(slots) || slots.length === 0) continue;
    await expect(slotSelect.locator('option')).toHaveCount(slots.length + 1);
    await slotSelect.selectOption(slots[0].starts_at);
    return { date, slot: slots[0] };
  }
  throw new Error('No se encontró un horario disponible para el profesional de prueba.');
}

async function createFixtureAppointment(page, note, fromDate = dateAfter(new Date().toISOString().slice(0, 10))) {
  await page.getByRole('button', { name: 'Nueva cita' }).click();
  await selectFixtureResources(page);
  const { date, slot } = await chooseAvailableDate(page, fromDate);
  await page.getByLabel('Notas de la cita').fill(note);
  const created = page.waitForResponse((response) =>
    response.request().method() === 'POST' &&
    new URL(response.url()).pathname.endsWith('/api/ortho/appointments')
  );
  await page.getByRole('button', { name: 'Guardar cita' }).click();
  const response = await created;
  expect([200, 201]).toContain(response.status());
  expect(Number(response.request().postDataJSON().duration_minutes)).toBeGreaterThan(0);
  await expect(page.getByRole('status')).toContainText('Cita creada correctamente.');
  const body = await response.json();
  return { date, slot, appointment: body.data?.data || body.data };
}

function appointmentDetail(page) {
  return page.locator('.agenda-modal').filter({
    has: page.getByRole('heading', { name: 'Detalle de la cita' }),
  });
}

async function openCreatedAppointment(page, id) {
  if (page.viewportSize().width <= 700) {
    const card = page.locator(`.daily-card[data-appointment-id="${id}"]`);
    await expect(card).toBeVisible({ timeout: 10000 });
    await card.locator('.daily-card-main').click();
  } else {
    const event = page.locator(`.fc-event[data-appointment-id="${id}"]`);
    await expect(event).toBeVisible({ timeout: 10000 });
    await event.click();
  }
  await expect(page.getByRole('heading', { name: 'Detalle de la cita' })).toBeVisible();
  await expect(appointmentDetail(page).locator('p').filter({ hasText: `Paciente: ${fixture.patient}` })).toBeVisible();
}

test('desktop calendar changes views and applies appointment filters', async ({ page }) => {
  test.skip(page.viewportSize().width <= 700, 'Calendar controls are replaced with a daily list on mobile.');
  await signInAndOpenAgenda(page);

  await page.getByRole('button', { name: 'Día', exact: true }).click();
  await expect(page.locator('.fc-timeGridDay-view')).toBeVisible();
  await page.getByRole('button', { name: 'Mes', exact: true }).click();
  await expect(page.locator('.fc-dayGridMonth-view')).toBeVisible();
  await page.getByRole('button', { name: 'Semana', exact: true }).click();
  await expect(page.locator('.fc-timeGridWeek-view')).toBeVisible();

  const filters = [
    ['Filtrar por profesional', '/api/ortho/appointments', 'professional_id'],
    ['Filtrar por servicio', '/api/ortho/appointments', 'service_id'],
    ['Filtrar por estado', '/api/ortho/appointments', 'status'],
  ];
  for (const [label, path, parameter] of filters) {
    const select = page.getByLabel(label);
    const value = await select.locator('option').nth(1).getAttribute('value');
    const responsePromise = page.waitForResponse((response) =>
      response.request().method() === 'GET' &&
      new URL(response.url()).pathname.endsWith(path) &&
      new URL(response.url()).searchParams.has(parameter)
    );
    await select.selectOption(value);
    const response = await responsePromise;
    expect(response.ok()).toBe(true);
    expect(new URL(response.url()).searchParams.get(parameter)).toBe(value);
  }
});

test('desktop and mobile can create, view, edit, reschedule and update an appointment', async ({ page }) => {
  await signInAndOpenAgenda(page);
  const uniqueNote = `Agenda flujo ${Date.now()}`;
  const { date, appointment } = await createFixtureAppointment(page, uniqueNote);

  await openCreatedAppointment(page, appointment.id);
  await expect(page.getByText(uniqueNote)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Historial de cambios' })).toContainText('Cita creada');
  const appointmentId = appointment.id;

  let rejectFirstUpdate = true;
  await page.route('**/api/ortho/appointments/*', async (route) => {
    const request = route.request();
    if (request.method() === 'PUT' && new URL(request.url()).pathname.endsWith(`/${appointmentId}`) && rejectFirstUpdate) {
      rejectFirstUpdate = false;
      await route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'El horario se superpone con otra cita.' }),
      });
      return;
    }
    await route.continue();
  });
  await appointmentDetail(page).getByRole('button', { name: 'Editar', exact: true }).click();
  await page.getByLabel('Notas de la cita').fill(`${uniqueNote} editada`);
  await page.getByRole('button', { name: 'Guardar cita' }).click();
  await expect(page.getByRole('alert')).toContainText('se superpone con otra cita');
  const retryUpdate = page.waitForResponse((response) =>
    response.request().method() === 'PUT' &&
    new URL(response.url()).pathname.endsWith(`/api/ortho/appointments/${appointmentId}`)
  );
  await page.getByRole('button', { name: 'Guardar cita' }).click();
  expect([200, 201]).toContain((await retryUpdate).status());
  await expect(page.getByRole('status')).toContainText('Cambios guardados.');

  await openCreatedAppointment(page, appointment.id);
  await appointmentDetail(page).getByRole('button', { name: 'Reprogramar', exact: true }).click();
  const rescheduleDay = dateAfter(date, 1);
  await chooseAvailableDate(page, rescheduleDay);
  await page.getByLabel('Motivo de reprogramación').fill('Cambio de agenda del paciente');
  const rescheduled = page.waitForResponse((response) =>
    response.request().method() === 'POST' && response.url().includes(`/api/ortho/appointments/${appointmentId}/reschedule`)
  );
  await page.getByRole('button', { name: 'Reprogramar cita' }).click();
  expect((await rescheduled).ok()).toBe(true);

  await openCreatedAppointment(page, appointment.id);
  const confirm = page.waitForResponse((response) =>
    response.request().method() === 'PATCH' && response.url().includes(`/api/ortho/appointments/${appointmentId}/status`)
  );
  await appointmentDetail(page).getByRole('button', { name: 'Confirmar', exact: true }).click();
  expect((await confirm).ok()).toBe(true);
  await expect(page.locator('.agenda-modal .status-pill')).toHaveText('Confirmada');

  const complete = page.waitForResponse((response) =>
    response.request().method() === 'PATCH' && response.url().includes(`/api/ortho/appointments/${appointmentId}/status`)
  );
  await appointmentDetail(page).getByRole('button', { name: 'Completar', exact: true }).click();
  expect((await complete).ok()).toBe(true);
  await expect(page.locator('.agenda-modal .status-pill')).toHaveText('Completada');
  await expect(page.getByRole('region', { name: 'Historial de cambios' })).toContainText('Cita completada');
});

test('a stale availability slot produces a visible HTTP 409 overlap error', async ({ page }) => {
  await signInAndOpenAgenda(page);
  const first = await createFixtureAppointment(page, `Agenda solapamiento ${Date.now()}`);

  await page.route('**/api/ortho/availability/slots*', async (route) => {
    const url = new URL(route.request().url());
    if (url.searchParams.get('date') === first.date) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [first.slot] }),
      });
      return;
    }
    await route.continue();
  });
  await page.getByRole('button', { name: 'Nueva cita' }).click();
  await page.getByLabel('Fecha de la cita').fill(dateAfter(first.date));
  await selectFixtureResources(page);
  const staleSlots = page.waitForResponse((response) =>
    response.url().includes('/api/ortho/availability/slots') &&
    new URL(response.url()).searchParams.get('date') === first.date
  );
  await page.getByLabel('Fecha de la cita').fill(first.date);
  expect((await staleSlots).ok()).toBe(true);
  await page.getByLabel('Horario disponible').selectOption(first.slot.starts_at);
  await page.getByLabel('Notas de la cita').fill(`Cita en horario ocupado ${Date.now()}`);

  const overlap = page.waitForResponse((response) =>
    response.request().method() === 'POST' &&
    new URL(response.url()).pathname.endsWith('/api/ortho/appointments')
  );
  await page.getByRole('button', { name: 'Guardar cita' }).click();
  expect((await overlap).status()).toBe(409);
  const visibleError = page.getByRole('alert');
  await expect(visibleError).toBeVisible();
  await expect(visibleError).toContainText(/\S+/);
});

test('appointment can be marked no-show and cancellation requires confirmation', async ({ page }) => {
  await signInAndOpenAgenda(page);
  const first = await createFixtureAppointment(page, `Agenda no show ${Date.now()}`);
  await openCreatedAppointment(page, first.appointment.id);
  const noShow = page.waitForResponse((response) =>
    response.request().method() === 'PATCH' && response.url().includes('/status')
  );
  await appointmentDetail(page).getByRole('button', { name: 'No asistió', exact: true }).click();
  expect((await noShow).ok()).toBe(true);
  await expect(page.locator('.agenda-modal .status-pill')).toHaveText('No asistió');
  await expect(appointmentDetail(page).getByRole('button', { name: 'Editar', exact: true })).toHaveCount(0);
  await expect(appointmentDetail(page).getByRole('button', { name: 'Reprogramar', exact: true })).toHaveCount(0);
  await expect(appointmentDetail(page).getByRole('button', { name: 'Cancelar cita', exact: true })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Historial de cambios' })).toContainText('Paciente ausente');
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();

  const { appointment } = await createFixtureAppointment(page, `Agenda cancelar ${Date.now()}`, dateAfter(first.date));
  await openCreatedAppointment(page, appointment.id);
  await appointmentDetail(page).getByRole('button', { name: 'Cancelar cita' }).click();
  await page.getByLabel('Motivo de cancelación').fill('Solicitud del paciente');
  const cancelled = page.waitForResponse((response) =>
    response.request().method() === 'POST' && response.url().includes(`/api/ortho/appointments/${appointment.id}/cancel`)
  );
  await page.locator('.agenda-modal').filter({
    has: page.getByRole('heading', { name: 'Cancelar cita' }),
  }).getByRole('button', { name: 'Confirmar cancelación' }).click();
  expect((await cancelled).ok()).toBe(true);
  await expect(page.locator('.agenda-modal .status-pill')).toHaveText('Cancelada');
  await expect(page.getByRole('region', { name: 'Historial de cambios' })).toContainText('Cita cancelada');
});
