# LUMII — Requisitos de Seguridad

## PRODUCTION_BLOCKER: TEMPORARY_SETTINGS_AUTHORIZATION

- Temporalmente abierta: `PUT /api/businesses/{business}` para editar configuración de clínica.
- Acceso: cualquier rol con membresía activa en ese negocio; requiere auth y membresía validada, sin acceso IDOR ni privilegios globales.
- Gestión de miembros sigue restringida a Owner/Admin; sin auto-cambios de rol, asignación BusinessOwner ni elevación a Admin por Admin.
- Antes de producción: reemplazar por capacidades granulares; probar todos los roles, membresía revocada, IDOR, autoelevación, validación de campos, persistencia y aislamiento.

**Repositorios:** `Lumii-back` y `Lumii`.  
**Estado:** requisitos pendientes de implementar; no modificar código durante esta fase de planificación.

---

## 1. Alcance

Aplica a toda la superficie de exposición de LUMII: API backend, frontend SPA, autenticación, sesiones, tenant isolation, dependencias, logs y administración.

Clasificación de severidad utilizada: P0 (crítica), P1 (alta), P2 (media), P3 (baja).

---

## 2. Requisitos de autenticación y sesiones

| ID | Requisito | Prioridad | Repositorio | Criterios de aceptación |
|----|-----------|-----------|-------------|-------------------------|
| S-01 | Tokens de sesión no legibles por JavaScript | P0 | Ambos | Cookie `HttpOnly`, `Secure` en producción, `SameSite=Lax/Strict`; token no en `localStorage` ni accesible vía JS. |
| S-02 | CSRF protegido al usar cookies stateful | P0 | Backend | Sanctum stateful con `SANCTUM_STATEFUL_DOMAINS`, `withCredentials`, CSRF cookie endpoint y middleware. |
| S-03 | Revocación de todos los tokens de un usuario en logout | P1 | Backend | Logout revoca todos los access tokens del usuario, no solo el actual. |
| S-04 | Cambio de contraseña obligatorio en primer acceso (SuperAdmin inicial) | P0 | Backend | Seeder crea cuenta con contraseña por variable de entorno; obliga cambio en primer login. |
| S-05 | Restablecimiento de contraseña y verificación de email | P1 | Backend | Endpoints de forgot/reset y email verification implementados y probados. |
| S-06 | Sin registro público de usuarios | P0 | Backend + Frontend | Rutas públicas de registro deshabilitadas (404/403); frontend sin formulario de registro; alta solo administrativa autorizada. |
| S-07 | Expiración corta de tokens y rotación | P1 | Backend | `SANCTUM_TOKEN_EXPIRATION` corto; rotación de credenciales sensibles. |

---

## 3. Requisitos de autorización y tenant isolation

| ID | Requisito | Prioridad | Repositorio | Criterios de aceptación |
|----|-----------|-----------|-------------|-------------------------|
| S-08 | Todo recurso vinculado a un negocio activo | P0 | Backend | Cada petición mutante/lectura valida `business_id` contra membresía activa del usuario; `X-Business-ID` nunca aceptado como prueba de autorización por sí solo. |
| S-09 | Policies en todos los recursos | P1 | Backend | Policies para pacientes, profesionales, servicios, citas, tratamientos, pagos, negocios, membresías; probadas por rol. |
| S-10 | platform_admin no otorga permisos de tenant automáticamente | P1 | Backend | Rol global solo `business.*` y `members.manage`; no accede a módulos Ortho sin membresía activa. |
| S-11 | Composite unique/FK en `(business_id, id)` en tablas tenant | P1 | Backend | Índices únicos compuestos en tablas clave para defensa en profundidad a nivel de BD. |
| S-12 | IDOR bloqueado en todos los endpoints | P0 | Backend | Ningún endpoint permite acceder/modificar recurso de otro negocio; pruebas de IDOR para cada endpoint mutante y de lectura. |
| S-13 | Rate limits por tenant en endpoints mutantes | P1 | Backend | Límites específicos por negocio/usuario en pacientes, citas, tratamientos, pagos; separados del límite de auth. |

---

## 4. Requisitos de entrada de datos y validación

| ID | Requisito | Prioridad | Repositorio | Criterios de aceptación |
|----|-----------|-----------|-------------|-------------------------|
| S-14 | Validación estricta de entrada en backend | P1 | Backend | Reglas de validación en todos los endpoints; no confiar en validación frontend. |
| S-15 | Sanitización de mensajes de error al cliente | P1 | Backend + Frontend | Errores internos no se exponen al usuario; detalles técnicos solo en logs. |
| S-16 | Validación de relaciones cross-tenant | P1 | Backend | Profesional, servicio, tratamiento, pago validados dentro del negocio activo antes de escribir. |

---

## 5. Requisitos de logs y auditoría de seguridad

| ID | Requisito | Prioridad | Repositorio | Criterios de aceptación |
|----|-----------|-----------|-------------|-------------------------|
| S-17 | Módulo de logs solo para SuperAdmin | P1 | Backend + Frontend | Endpoints de logs protegidos por backend (rol SuperAdmin); sección de logs con filtros, paginación, búsqueda. |
| S-18 | No exponer secretos en logs | P0 | Backend | Logs sin contraseñas, tokens, secretos ni información clínica innecesaria. |
| S-19 | Registro de accesos al módulo de logs | P1 | Backend | Cada acceso al módulo de logs queda registrado. |
| S-20 | Diferenciar logs técnicos de historial de auditoría | P1 | Backend | Documentación clara de si comparten infraestructura o son sistemas separados. |

---

## 6. Requisitos de dependencias y cadena de suministro

| ID | Requisito | Prioridad | Repositorio | Criterios de aceptación |
|----|-----------|-----------|-------------|-------------------------|
| S-21 | Auditoría de dependencias en CI | P0 | Ambos | `composer audit` y `npm audit` (o pnpm equivalent) en CI; falla en críticas/altas. |
| S-22 | Lockfiles reproducibles | P1 | Ambos | `package-lock.json` / `composer.lock` / `pnpm-lock.yaml` presentes y actualizados. |
| S-23 | Un gestor de paquetes oficial por proyecto | P1 | Ambos | Documentado en README; un solo lockfile por proyecto. |
| S-24 | Eliminar dependencias obsoletas o sin uso | P1 | Ambos | Build y pruebas pasan tras eliminación de paquetes no usados. |
| S-25 | Documentar vulnerabilidades no corregibles | P2 | Ambos | Registro de vulnerabilidades conocidas con justificación, riesgo y mitigación. |

---

## 7. Requisitos de infraestructura y despliegue

| ID | Requisito | Prioridad | Repositorio | Criterios de aceptación |
|----|-----------|-----------|-------------|-------------------------|
| S-26 | TLS obligatorio en producción | P0 | Backend | `SESSION_SECURE_COOKIE`, HTTPS, `DB_SSLMODE=verify-full` con certificados confiables. |
| S-27 | Secretos gestionados, no en repositorio | P0 | Backend | `.env` no comprometido; variables de entorno para contraseñas iniciales y secretos. |
| S-28 | `APP_DEBUG=false` en producción | P0 | Backend | Configuración de producción con debug desactivado. |
| S-29 | Backups automatizados y restore drill | P2 | Backend | Backups programados; restore probado; retención definida. |

---

## 8. Requisitos de frontend específicos

| ID | Requisito | Prioridad | Repositorio | Criterios de aceptación |
|----|-----------|-----------|-------------|-------------------------|
| S-29 | Manejo centralizado de errores comprensibles | P1 | Frontend | Errores 401/403/409 traducidos a mensajes claros; validación por campo; notificaciones consistentes. |
| S-30 | 403 manejado en router y API client | P1 | Frontend | Respuesta 403 muestra error de permisos, no falla silenciosamente. |
| S-31 | Sesión expirada informada al usuario | P1 | Frontend | 401 redirige a login con mensaje claro de sesión expirada. |

---

## 9. Requisitos de seguridad para consentimientos y encuentros clínicos

| ID | Requisito | Prioridad | Repositorio | Criterios de aceptación |
|----|-----------|-----------|-------------|-------------------------|
| S-32 | Aislamiento estricto por negocio en consentimientos y encuentros | P0 | Backend | Todos los consentimientos y encuentros filtran por `business_id`; nunca aceptar `business_id` del cliente como autoridad. |
| S-33 | Autorización por roles para consentimientos | P1 | Backend | Solo profesionales autorizados presentan consentimientos; solo pacientes o representantes firman; políticas por rol probadas. |
| S-34 | Documentos no en rutas públicas | P0 | Backend | Ningún documento clínico accesible por URL permanente sin autorización; URLs con token de acceso temporal o firmadas. |
| S-35 | Integridad documental de consentimientos firmados | P0 | Backend | Copia inmutable del contenido y versión de plantilla preservada en cada consentimiento firmado; protección contra modificación posterior. |
| S-36 | Auditoría de acceso y modificación de consentimientos | P1 | Backend | Registro de quién consultó o modificó cada consentimiento; separado de logs técnicos. |
| S-37 | No registrar información clínica en logs técnicos | P0 | Backend | Logs técnicos sin datos de pacientes, procedimientos ni contenido de consentimientos; auditoría clínica en sistema separado. |
| S-38 | Política de retención de consentimientos | P2 | Backend | Tiempo de conservación definido según regulación local; documento de política. |
| S-39 | Protección de datos de representantes legales | P1 | Backend | Datos del representante con mismo nivel de protección que los del paciente. |
| S-40 | Firma manuscrita no equivale a firma digital certificada | P0 | Ambos | No afirmar cumplimiento de firma digital certificada sin proveedor y mecanismo que lo respalde; documentar limitación. |

---

## 10. Matriz de requisitos vs tareas del backlog

| Req. | Tareas relacionadas |
|------|---------------------|
| S-01 | LUMII-004, LUMII-307 |
| S-02 | LUMII-004 |
| S-03 | LUMII-004 |
| S-04 | LUMII-402 |
| S-05 | LUMII-004 (pendiente) |
| S-06 | LUMII-401 |
| S-07 | LUMII-004 |
| S-08 | LUMII-001, LUMII-004b, LUMII-405 |
| S-09 | LUMII-005 (policies existentes) |
| S-10 | LUMII-004, LUMII-404 |
| S-11 | LUMII-001 (migraciones) |
| S-12 | LUMII-802 |
| S-13 | LUMII-004b |
| S-14 | LUMII-005, LUMII-405 |
| S-15 | LUMII-307 |
| S-16 | LUMII-405 |
| S-17 | LUMII-404 |
| S-18 | LUMII-404 |
| S-19 | LUMII-404 |
| S-20 | LUMII-404 |
| S-21 | LUMII-208 |
| S-22 | LUMII-206 |
| S-23 | LUMII-205 |
| S-24 | LUMII-207 |
| S-25 | LUMII-209 |
| S-26 | LUMII-703 |
| S-27 | LUMII-402, LUMII-703 |
| S-28 | LUMII-703 |
| S-29 | LUMII-307 |
| S-30 | LUMII-307 |
| S-31 | LUMII-307 |
| S-32 | LUMII-900, LUMII-909, LUMII-916 |
| S-33 | LUMII-902, LUMII-916 |
| S-34 | LUMII-910, LUMII-916 |
| S-35 | LUMII-910, LUMII-916 |
| S-36 | LUMII-916, LUMII-917 |
| S-37 | LUMII-916 |
| S-38 | LUMII-916 |
| S-39 | LUMII-910, LUMII-916 |
| S-40 | LUMII-913, LUMII-916 |

---

## 10. Pruebas requeridas

- Pruebas de IDOR y tenant isolation para cada endpoint mutante y de lectura.
- Pruebas de autorización por rol (owner, admin, professional, receptionist, platform_admin).
- Pruebas de rate limiting en endpoints mutantes.
- Pruebas de registro público rechazado (404/403).
- Pruebas de seeder SuperAdmin idempotente y cambio de contraseña.
- Pruebas de logs SuperAdmin (autorización y registro de accesos).
- Pruebas de dependencias en CI (`composer audit`, `npm audit`).
- Pruebas de IDOR y tenant isolation para endpoints de encuentros clínicos y consentimientos.
- Pruebas de integridad documental: snapshot inmutable de consentimientos firmados.
- Pruebas de validación de consentimiento obligatorio antes de completar encuentro.

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no ejecuta migraciones, no hace commits ni push, y no declara como producción nada validado solo en desarrollo aislado.
