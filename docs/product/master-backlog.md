# LUMII — Master Backlog

**Propósito:** backlog único, coherente y accionable para LUMII Core y LUMII Ortho. Permite que un agente de IA que acceda a un solo repositorio (frontend o backend) comprenda el alcance global, las dependencias y el orden de implementación.

**Repositorios:** `Lumii-back` (Laravel 12, PHP 8.4, PostgreSQL) y `Lumii` (Vue 3, Vue CLI 5).

**Estado general:** desarrollo en QA aislado validado con PostgreSQL. No aprobado para piloto ni producción.

---

## Convenciones de estado y validación

Cada tarea incluye:
- **Estado de implementación:** Implementado / Implementado no validado / Validado en desarrollo aislado / Validado para piloto / Validado para producción / Pendiente.
- **Estado de validación:** idem, con referencia a evidencia (archivo de prueba, reporte QA, documento).
- No se declara "terminado" solo por existir código.

---

## Tareas existentes (mantenidas)

| ID | Nombre | Prioridad | Complejidad | Estado impl. | Estado validación | Repositorio |
|----|--------|-----------|-------------|--------------|-------------------|-------------|
| LUMII-001 | Reconciliar motor de base de datos y compose | P0 | M | Implementado (Compose usa PostgreSQL) | Pendiente de validar arranque limpio | Ambos |
| LUMII-002 | CI validado con PostgreSQL | P0 | M | Implementado (workflows por repo) | Pendiente de ejecutar en GitHub Actions | Ambos |
| LUMII-003 | Definir y documentar alcance paquete simple | P1 | S | Pendiente | Pendiente | Producto |
| LUMII-004 | Endurecer autenticación y sesión | P1 | L | Implementado no validado | Parcial (QA aislado) | Ambos |
| LUMII-004b | Rate limits por tenant en endpoints mutantes | P1 | S | Pendiente | Pendiente | Backend |
| LUMII-005 | Eliminar código muerto y roto | P1 | S | Parcial (controladores no referenciados eliminados) | Pendiente de prueba de rutas y revisión completa | Backend |
| LUMII-006 | Gaps frontend: 403, selector de negocio, modales | P1 | M | Implementación y pruebas E2E ampliadas | Pendiente ejecución Playwright/CI | Frontend |
| LUMII-007 | Suite E2E completa en una invocación | P1 | M | Pendiente | Pendiente | Frontend |
| LUMII-008 | Módulo de pagos completo | P2 | L | Implementación parcial | No validado | Backend |
| LUMII-009 | Dashboard y reportes reales | P2 | M | Parcial: resumen real de citas/pacientes y agenda diaria conectado; ingresos/consentimientos no conectados | No validado (pruebas añadidas, sin ejecución) | Backend |
| LUMII-010 | Notificaciones e integraciones | P2 | L | Pendiente | Pendiente | Ambos |
| LUMII-011 | Múltiples negocios por usuario + cambio de negocio | P2 | M | Implementado no validado | No verificado (cache) | Ambos |
| LUMII-012 | Cobertura de pruebas y gate de coverage | P3 | M | Pendiente | Pendiente | Ambos |
| LUMII-013 | Prueba de concurrencia multi-nodo | P3 | L | Implementado no validado | Parcial (un nodo) | Backend |
| LUMII-014 | Backups automatizados y restore drill | P3 | M | Documentado no implementado | Pendiente | DevOps |
| LUMII-100 | Módulo EMR / historias clínicas | FUTURO | XL | NO IMPLEMENTADA | NO IMPLEMENTADA | Ambos |
| LUMII-101 | Suscripciones y facturación recurrente | FUTURO | L | NO IMPLEMENTADA | NO IMPLEMENTADA | Backend |
| LUMII-102 | Verticales LUMII Beauty / LUMII Business | FUTURO | M | Placeholder | NO IMPLEMENTADA | Ambos |
| LUMII-103 | Proveedor de pagos terceros (PCI) | FUTURO | XL | NO IMPLEMENTADA | NO IMPLEMENTADA | Backend |
| LUMII-104 | IA / interoperabilidad Colombia | FUTURO | L | NO IMPLEMENTADA | NO IMPLEMENTADA | Backend |

---

## Nuevas tareas — Seguridad (P0)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| LUMII-201 | Auditar vulnerabilidades críticas y altas de dependencias | Revisar dependencias frontend y backend (Axios, npm, transitivas, herramientas de compilación) e identificar vulnerabilidades críticas/altas. | Dependencias con vulnerabilidades conocidas sin revisar. | Ambos | Seguridad, dependencias | LUMII-001 | P0 | M | Actualizar puede romper compatibilidad | Informe de vulnerabilidades con severidad; ninguna crítica sin justificar | `composer audit`, `npm audit`, reporte documentado | Pendiente | Pendiente |
| LUMII-202 | Actualizar paquetes vulnerables a versiones seguras | Actualizar paquetes con vulnerabilidades a versiones seguras y compatibles. | Vulnerabilidades conocidas expuestas. | Ambos | Seguridad, dependencias | LUMII-201 | P0 | M | Incompatibilidades de versiones mayores | Todas las pruebas pasan tras actualización; lockfiles actualizados | Suite completa + build frontend | Pendiente | Pendiente |
| LUMII-203 | Evaluar migración de Axios a ofetch / cliente HTTP moderno | Estudiar si conviene reemplazar Axios en frontend por ofetch u otro cliente moderno, evaluando compatibilidad con Vue 3 y arquitectura actual. | Axios como devDependency usada en runtime; cliente HTTP anticuado. | Frontend | API client | LUMII-201 | P1 | M | Romper llamadas API existentes | Decisión documentada; si se migra, todas las llamadas funcionan | Pruebas E2E de API | Pendiente | Pendiente |
| LUMII-204 | Evaluar pnpm como gestor de paquetes frontend | Estudiar adopción de pnpm en frontend (gestor de paquetes, no librería HTTP). Decisión basada en compatibilidad, mantenimiento y seguridad. | Gestión de paquetes con npm; posible mejora en seguridad y reproducibilidad. | Frontend | Tooling | LUMII-201 | P1 | S | Cambiar gestor puede romper CI/lockfile | Decisión documentada con justificación; si se adopta, pnpm-lock.yaml reproducible | `npm ci` o `pnpm install` + build | Pendiente | Pendiente |
| LUMII-205 | Un único gestor de paquetes oficial por proyecto | Definir y documentar gestor oficial (npm o pnpm) en frontend y composer en backend; eliminar dobles gestores. | Inconsistencia en gestión de dependencias. | Ambos | Tooling | LUMII-204 | P1 | XS | Confusión entre desarrolladores | Documentado en README de cada repo; un solo lockfile por proyecto | Revisión de documentos | Pendiente | Pendiente |
| LUMII-206 | Generar y mantener lockfiles reproducibles | Garantizar package-lock.json / composer.lock / pnpm-lock.yaml presentes y actualizados; versiones reproducibles. | Falta de reproducibilidad de builds. | Ambos | Tooling | LUMII-205 | P1 | S | Lockfiles desactualizados | Lockfiles en repositorio; CI instala con lockfile | `npm ci`, `composer install` | Pendiente | Pendiente |
| LUMII-207 | Eliminar dependencias obsoletas o sin uso | Revisar y eliminar paquetes no utilizados (ej. axios en devDependencies usado en runtime, librerías visuales competidoras). | Dependencias muertas aumentan superficie de ataque. | Ambos | Tooling | LUMII-201 | P1 | S | Eliminar algo aún usado | Build y pruebas pasan tras eliminación | Build + suite completa | Parcial (Axios está en dependencies; `@iconify/vue` sin uso retirado) | Pendiente |
| LUMII-208 | Añadir auditorías de dependencias a CI | Incluir `composer audit` y `npm audit` (o equivalente pnpm) en CI como pasos que fallen en vulnerabilidades críticas/altas. | No hay auditoría automática en CI. | Ambos | CI, seguridad | LUMII-201 | P1 | S | CI muy restrictivo bloquea releases | CI ejecuta auditorías; crítico/alto falla el build | Ejecución de CI | Pendiente | Pendiente |
| LUMII-209 | Documentar vulnerabilidades no corregibles inmediatamente | Registrar vulnerabilidades que no se puedan parchear ya con justificación, riesgo y mitigación. | Transparencia sobre deuda de seguridad. | Ambos | Seguridad | LUMII-201 | P1 | XS | Olvido de riesgos conocidos | Documento de vulnerabilidades conocidas con estado | Revisión periódica | Pendiente | Pendiente |

---

## Nuevas tareas — Frontend y UX/UI (P1)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| LUMII-301 | Design system y tokens de diseño | Crear sistema de diseño: tokens de color, tipografía, espaciado, bordes. Estética clínica limpia y profesional. | Falta de coherencia visual; dashboard genérico. | Frontend | UI, diseño | LUMII-205 | P1 | M | Sobreingeniería del design system | Tokens definidos; componentes usan tokens; guía de estilos | Revisión visual + pruebas móviles/desktop | Pendiente | Pendiente |
| LUMII-302 | Componentes visuales compartidos | Implementar inputs, selects, autocomplete, date pickers, time pickers, modales, dialogs, dropdowns, tabs, toasts, tooltips, data tables, paginación, formularios, validaciones, carga, confirmación. | Componentes dispersos e inconsistentes. | Frontend | UI | LUMII-301 | P1 | M | Librerías compiten entre sí | Un solo sistema UI; formularios intuitivos; no librerías visuales duplicadas | Pruebas de componentes + E2E | Pendiente | Pendiente |
| LUMII-303 | Evaluar Tailwind CSS + PrimeVue con Vue CLI | Verificar compatibilidad estable de Tailwind + PrimeVue con Vue CLI 5. Documentar impacto si se cambia sistema de compilación. | Stack visual actual anticuado y sin coherencia. | Frontend | UI, build | LUMII-301 | P1 | M | Inestabilidad en build | Decisión documentada; si se adopta, build funciona; no múltiples librerías visuales | Build frontend + lint | Pendiente | Pendiente |
| LUMII-304 | Layout principal, navegación y sidebar responsive | Construir layout principal con navegación y sidebar adaptados a móviles y escritorio. | Navegación actual básica sin sidebar consistente. | Frontend | Navegación, layout | LUMII-301 | P1 | M | UX pobre en móvil | Layout responsive; navegación móvil intuitiva con una mano | Pruebas móviles (390×844) y desktop | Pendiente | Pendiente |
| LUMII-305 | Estados de carga, error, vacío y éxito | Estandarizar estados de UI (loading, error, empty, success) en todas las vistas y formularios. | UX inconsistente ante errores y cargas. | Frontend | UI | LUMII-302 | P1 | S | Fragmentación de estados | Cada vista maneja los 4 estados de forma consistente | Pruebas de UI + E2E | Pendiente | Pendiente |
| LUMII-306 | Simplificación de internacionalización | Eliminar dependencias FR/EN innecesarias; español como idioma principal; formatos para Latinoamérica/Colombia; documentar retiros. | Orientación Canadá/FR-EN obsoleta; acoplamiento innecesario. | Frontend | i18n, localización | LUMII-205 | P1 | S | Eliminar algo útil futuro | Solo español activo; formatos CO; sin referencias a Canadá/FR/EN en UI | Pruebas de textos y fechas | Pendiente | Pendiente |
| LUMII-307 | Manejo centralizado de errores comprensibles | Sistema centralizado que traduce errores (409 conflicto, 401 sesión expirada, 403 permisos, validación por campo) a mensajes claros. | Mensajes crudos tipo "Request failed with status code 409". | Frontend | API client, UX | LUMII-302 | P1 | M | Ocultar errores reales | Errores traducidos; validación por campo; detalles técnicos solo en logs | Pruebas de escenarios de error + E2E | Pendiente | Pendiente |
| LUMII-308 | Estrategia mobile-first transversal | Diseñar toda la app primero para móviles: navegación una mano, áreas táctiles, tablas adaptadas, modales, calendario móvil, sin scroll horizontal. | Diseño centrado en escritorio; UX pobre en móvil. | Frontend | UX, todos los módulos | LUMII-304 | P1 | M | Rendimiento en gama media | Pruebas visuales y funcionales móviles y desktop; rendimiento aceptable | Pruebas móviles + desktop | Pendiente | Pendiente |
| LUMII-309 | Página pública de cada clínica | Página pública estándar, elegante, configurable: nombre, logo, descripción, servicios, profesionales, contacto, dirección, horarios. Separar de app administrativa. | No existe presencia pública por clínica. | Frontend | Módulo público | LUMII-301, LUMII-304 | P2 | M | Mezclar datos públicos y privados | URLs públicas por clínica; responsive; SEO básico; datos solo del negocio correspondiente | Pruebas de página pública + E2E móvil | Pendiente | Pendiente |
| LUMII-310 | Librería de gráficos y visualizaciones | Evaluar PrimeVue vs ApexCharts/ECharts; incorporar gráficos de ingresos, evolución pacientes, actividad clínica, tratamientos, finanzas. | No hay visualizaciones de datos. | Frontend | Dashboard, reportes | LUMII-301, LUMII-009 | P2 | M | Librería demasiado pesada | Gráficos limpios, responsive, datos del backend con aislamiento por negocio | Pruebas de renderizado + datos reales | Pendiente | Pendiente |
| LUMII-311 | Dashboards con métricas reales | Implementar dashboards con indicadores: pacientes, citas, ingresos, actividad, tratamientos. Datos reales, no estáticos. | Dashboard actual devuelve solo nombre de usuario. | Frontend | Dashboard | LUMII-009, LUMII-310 | P2 | M | Mostrar datos sin backend | Parcial: citas y pacientes persistidos, resumen diario y semana aislado por negocio; faltan ingresos, tratamientos, actividad clínica real y QA | Pruebas de integración + E2E | Parcial | Pendiente |

---

## Nuevas tareas — Backend (P0-P2)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| LUMII-401 | Deshabilitar registro público de usuarios | Eliminar/deshabilitar registro público en rutas backend; frontend sin registro; alta solo por mecanismo administrativo autorizado. | Registro público expuesto permite cuentas no autorizadas. | Backend | Auth | LUMII-004 | P0 | S | Usuarios ya registrados antes del cambio | Rutas públicas de registro devuelven 404/403; no hay endpoints alternativos de registro | Pruebas de auth (registro rechazado) | Ruta/controlador API retirados con prueba 404; formulario de login y registro de la página de citas retirados; confirmación CI pendiente | Parcial |
| LUMII-402 | Usuario inicial SuperAdmin vía seeder idempotente | Seeder/bootstrap para crear admin@admin.admin con contraseña por variable de entorno (no hardcodeada), rol SuperAdmin, idempotente, no sobrescribe existentes, cambio de contraseña primer acceso. | No hay cuenta administrativa inicial controlada. | Backend | Auth, usuarios | LUMII-401 | P0 | M | Credenciales inseguras por defecto | Seeder idempotente; contraseña por env; cambio obligatorio primer acceso; documentado dev/prod | Pruebas de seeder + prueba de cambio de contraseña | Pendiente | Pendiente |
| LUMII-403 | Validar y actualizar dependencias backend | Auditar paquetes PHP/Composer; actualizar vulnerables; mantener compatibilidad Laravel 12 / PHP 8.4. | Posibles vulnerabilidades en dependencias backend. | Backend | Dependencias | LUMII-201 | P0 | M | Romper compatibilidad | `composer audit` limpio de críticas/altas; pruebas pasan | PHPUnit + composer audit | Pendiente | Pendiente |
| LUMII-404 | Sistema de logs para SuperAdmin | Módulo de logs solo SuperAdmin: errores, excepciones, fallos auth, acciones admin, seguridad. Backend centraliza eventos; frontend sección con filtros, paginación, búsqueda. Protegido solo SuperAdmin; no exponer secretos. | No hay visibilidad operativa para SuperAdmin. | Backend | Logs, admin | LUMII-004, LUMII-402 | P1 | M | Exponer datos sensibles en logs | Endpoints solo SuperAdmin; sin contraseñas/tokens en logs; retención definida; registro de accesos a logs | Pruebas de autorización + pruebas de logs | Pendiente | Pendiente |
| LUMII-405 | Desacoplar módulo de agenda (límites de dominio) | Separar controladores, casos de uso, servicios, modelos y persistencia de agenda. Contratos claros; evitar consultas directas entre módulos; mantener aislamiento por negocio. Arquitectura monolito modular extraíble. | Acoplamiento entre agenda y otros módulos; difícil extracción futura. | Backend | Agenda, arquitectura | LUMII-001, LUMII-005 | P1 | L | Sobreingeniería prematura | Contratos documentados; sin imports circulares; agenda puede extraerse sin reescribir sistema | Pruebas de aislamiento de agenda + tenant | Pendiente | Pendiente |
| LUMII-406 | Entidades y reglas de pricing y planes | Definir entidades: planes (Básico, Interoperabilidad, Asistente IA), funcionalidades, límites, suscripciones. Reglas de validación de permisos desde backend, no solo frontend. No cobros recurrentes aún. | No hay estructura comercial de planes ni autorización de funcionalidades. | Backend | Producto, pricing | LUMII-003 | P2 | L | Mezclar pricing con funcionalidades inexistentes | Entidades y relaciones definidas; validación de funcionalidades en backend; distinción disponible/planificado/futuro | Pruebas de modelo de planes + autorización | Pendiente | Pendiente |
| LUMII-407 | Endpoints para página pública de clínica | Recursos backend para datos públicos de clínica: nombre, logo, descripción, servicios, profesionales, contacto, dirección, horarios. Datos solo del negocio correspondiente. | Backend no expone datos públicos por clínica. | Backend | Módulo público | LUMII-001, LUMII-309 | P2 | M | Exponer datos privados | Endpoints públicos filtran solo datos autorizados; tenant-scoped | Pruebas de tenant isolation + endpoints públicos | Pendiente | Pendiente |

---

## Nuevas tareas — Arquitectura (P1-P2)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| LUMII-501 | ADR: desacoplamiento de módulos y extracción futura | Documentar decisiones arquitectónicas: límites de dominio, contratos, interfaces, eventos, separación presentación/negocio/persistencia. No microservicios todavía. | Falta de ADRs actualizados para modularidad. | Ambos | Arquitectura | LUMII-001 | P1 | L | Complejidad distribuida prematura | ADRs aprobados; límites claros; agenda como módulo piloto de extracción | Revisión de arquitectura | Pendiente | Pendiente |
| LUMII-502 | Separar lógica de negocio, presentación y acceso a datos (frontend) | Separar módulo de agenda de componentes globales; evitar dependencias directas con pacientes/profesionales/ servicios; definir servicios y eventos. | Acoplamiento visual entre módulos frontend. | Frontend | Agenda, UI | LUMII-301, LUMII-501 | P1 | M | Imports circulares | Agenda no depende directamente de componentes de otros módulos; pruebas de aislamiento | Pruebas de módulos frontend | Pendiente | Pendiente |
| LUMII-503 | Matriz funcionalidad ↔ tareas frontend/backend | Matriz que relaciona cada funcionalidad con tareas de frontend y backend, responsabilidades y dependencias. | Falta de visibilidad de quién hace qué. | Ambos | Arquitectura, backlog | Todos | P1 | S | Matriz desactualizada | Matriz completa y revisable; un agente de un solo repo entiende su alcance | Revisión cruzada | Pendiente | Pendiente |

---

## Nuevas tareas — Producto y comercial (P1-P2)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| LUMII-601 | Documentar visión de producto LUMII | Visión clara: qué es LUMII, objetivo, módulos existentes y pendientes, responsabilidades frontend/backend, dependencias, decisiones tomadas, falta para comercial/piloto/producción. | Falta de visión unificada entre repositorios. | Ambos | Producto | Todos | P1 | S | Visión desactualizada | Documento leído por agente de un solo repo sin pérdida de contexto | Revisión de consistencia | Pendiente | Pendiente |
| LUMII-602 | Definir planes comerciales (Básico, Interoperabilidad, Asistente IA) | Estructurar tres niveles con capacidades incluidas; diferenciar disponibles/planificados/futuro; no inventar integraciones clínicas; backend valida permisos. | No hay estructura de pricing ni autorización de funcionalidades. | Backend | Producto, pricing | LUMII-003, LUMII-406 | P2 | L | Pricing solo visual sin backend | Tres planes definidos; entidades y reglas de límites; validación en backend; sin cobros recurrentes aún | Pruebas de modelo comercial | Pendiente | Pendiente |
| LUMII-603 | Definir alcance paquete comercial simple | Confirmar con cliente qué funcionalidades forman el paquete simple; no inventar alcance. | Alcance comercial no definido. | Producto | Todos | LUMII-003 | P1 | S | Alcance asumido sin evidencia | Documento de alcance aceptado; mapeado a estados de funcionalidad | Revisión de producto | Pendiente | Pendiente |

---

## Nuevas tareas — Infraestructura y DevOps (P0-P3)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| LUMII-701 | Ajustar compose raíz a PostgreSQL con puerto no conflictivo | Compose raíz usa PostgreSQL (puerto 5433 host / 5432 interno) para no chocar con contenedor existente en 5432. | Compose raíz aún usa MySQL 8.4. | Backend | DevOps, DB | LUMII-001 | P0 | S | Puerto en uso | `docker compose config --quiet` válido; backend conecta a `database:5432` | Arranque de stack + migrate | Implementado (compose) | No ejecutado (no deploy) |
| LUMII-702 | Reconstruir imagen backend con pdo_pgsql | Backend necesita extensión pdo_pgsql instalada para conectar a PostgreSQL. | Error could not find driver (pgsql). | Backend | DevOps | LUMII-701 | P0 | XS | Imagen no reconstruida | `php -m` incluye pdo_pgsql; migraciones ejecutan | PHPUnit contra PostgreSQL | Pendiente | Pendiente |
| LUMII-703 | CD / despliegue a staging y producción | Pipeline de CD con entorno staging, TLS, secretos gestionados, backups automatizados, restore drill. | No hay despliegue ni infra de producción. | Backend | DevOps | LUMII-001, LUMII-002, LUMII-014 | P3 | L | Despliegue sin pruebas | Staging desplegado; backups programados; restore probado; TLS en producción | Drill de restore + pruebas en staging | Pendiente | Pendiente |

---

## Nuevas tareas — Calidad y testing (P1-P3)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| LUMII-801 | Pruebas visuales y funcionales móviles y desktop | Añadir pruebas Playwright para resoluciones móviles y desktop en todas las vistas nuevas y existentes. | Cobertura móvil insuficiente; business-switch/cache no verificados. | Frontend | Testing, UX | LUMII-308, LUMII-007 | P1 | M | Pruebas frágiles | Suite E2E pasa en móvil y desktop; business-switch y cache invalidation verificados | Playwright móvil + desktop | Pendiente | Pendiente |
| LUMII-802 | Pruebas de seguridad y autorización | Añadir pruebas de seguridad: IDOR, tenant isolation, RBAC, rate limits, logs SuperAdmin, errores. | Cobertura de seguridad limitada. | Backend | Seguridad, testing | LUMII-004b, LUMII-404 | P1 | M | Falsos negativos | Pruebas de seguridad pasan; cobertura de endpoints mutantes | PHPUnit seguridad + autorización | Pendiente | Pendiente |
| LUMII-803 | Gate de cobertura en CI | Configurar cobertura y gate en CI para backend y frontend. | No hay gate de cobertura. | Ambos | Testing, CI | LUMII-002, LUMII-012 | P3 | M | Gate muy estricto bloquea | CI mide y reporta cobertura; umbral definido | Reporte de cobertura en CI | Pendiente | Pendiente |

---

## Nuevas tareas — Encuentros Clínicos, Procedimientos y Consentimientos Informados (P0-P2)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| LUMII-900 | Backend: modelo y migración de Office Visits / Clinical Encounters | Crear modelo, migración y factores de negocio para encuentros clínicos (paciente, profesional, negocio, fecha, motivo, estado, notas clínicas). | No existe módulo de encuentros clínicos independiente de la agenda. | Backend | Office Visits | LUMII-001, LUMII-405 | P0 | L | Acoplamiento prematuro con agenda | Modelo definido; aislamiento por business_id; relación opcional con cita | Pruebas de modelo + tenant isolation | Pendiente | Pendiente |
| LUMII-901 | Backend: controladores y endpoints de Office Visits | Implementar endpoints CRUD para encuentros clínicos: crear, editar, consultar, listar, cancelar. | Falta de API para gestionar encuentros clínicos. | Backend | Office Visits | LUMII-900 | P0 | L | Endpoints expuestos sin autorización | Endpoints protegidos por auth:sanctum y business.context; validación de entrada | PHPUnit endpoints + pruebas de autorización | Pendiente | Pendiente |
| LUMII-902 | Backend: policies y autorización para Office Visits | Definir policies para encuentros clínicos por rol (owner, admin, professional, receptionist). | Sin control de acceso granular en encuentros clínicos. | Backend | Office Visits, Seguridad | LUMII-900, LUMII-004 | P1 | M | Autorización insuficiente | Policies probadas por rol; IDOR bloqueado | Pruebas de policies + IDOR | Pendiente | Pendiente |
| LUMII-903 | Frontend: módulo Office Visits (vistas y componentes) | Construir vistas de creación, edición, listado y detalle de encuentros clínicos. | No existe interfaz para encuentros clínicos en frontend. | Frontend | Office Visits, UI | LUMII-301, LUMII-302, LUMII-901 | P1 | L | UX inconsistente con módulos existentes | Vistas móviles y desktop; estados loading/error/vacío/success | Pruebas de UI + E2E móvil/desktop | Pendiente | Pendiente |
| LUMII-904 | Frontend: servicios API para Office Visits | Implementar servicios Axios para consumir endpoints de encuentros clínicos. | No hay capa de servicios para encuentros clínicos. | Frontend | Office Visits, API client | LUMII-901, LUMII-307 | P1 | M | Errores de API no manejados | Manejo centralizado de errores 401/403/409 | Pruebas de integración API | Pendiente | Pendiente |
| LUMII-905 | Backend: catálogo de procedimientos (modelo, migración, endpoints) | Crear modelo de procedimiento con business_id, categoría, duración, profesionales habilitados, consentimientos requeridos. | No existe catálogo configurable de procedimientos por negocio. | Backend | Procedures | LUMII-001, LUMII-405 | P0 | L | Reglas de consentimiento hardcodeadas | Reglas de consentimiento en backend, no en frontend; multi-tenant | Pruebas de modelo + tenant isolation | Pendiente | Pendiente |
| LUMII-906 | Backend: reglas de consentimiento por procedimiento | Definir relación configurable entre procedimientos, tratamientos, medicamentos y consentimientos. | No hay forma de determinar qué consentimientos requiere un procedimiento. | Backend | Procedures, Consent | LUMII-905 | P1 | M | Reglas incompletas o ambiguas | Reglas configurables por negocio; procedimiento determina consentimientos requeridos | Pruebas de reglas de consentimiento | Pendiente | Pendiente |
| LUMII-907 | Frontend: catálogo de procedimientos (gestión por negocio) | Construir vistas para crear, editar, activar/desactivar procedimientos por negocio. | No existe interfaz para gestionar catálogo de procedimientos. | Frontend | Procedures, UI | LUMII-301, LUMII-302, LUMII-905 | P1 | M | Datos inconsistentes entre negocio | Catálogo filtrado por negocio activo | Pruebas de UI + E2E | Pendiente | Pendiente |
| LUMII-908 | Frontend: selección de procedimientos en encuentro clínico | Componente para seleccionar procedimientos al crear/editar un encuentro; calcular consentimientos requeridos. | No hay vinculación entre procedimientos y encuentros clínicos en frontend. | Frontend | Office Visits, Procedures | LUMII-903, LUMII-907, LUMII-906 | P1 | M | Consentimientos requeridos no visibles | Al seleccionar procedimiento, sistema muestra consentimientos necesarios | Pruebas de flujo + E2E | Pendiente | Pendiente |
| LUMII-909 | Backend: plantillas de consentimiento (modelo, migración, endpoints) | Crear modelo de plantilla de consentimiento con versionado, contenido, versión, estado activo. | No existe módulo de plantillas de consentimiento informado. | Backend | Consent | LUMII-001 | P0 | L | Contenido de plantilla modificable sin versión | Plantillas versionadas; modificación crea nueva versión; consentimientos firmados inmutables | Pruebas de modelo + versionado | Pendiente | Pendiente |
| LUMII-910 | Backend: registro de consentimiento firmado (evidencia inmutable) | Crear modelo de consentimiento firmado con snapshot de contenido, versión, firma, fecha, estado. | No hay registro de quién firmó, cuándo y qué versión aceptó. | Backend | Consent | LUMII-909, LUMII-900 | P0 | L | Firma sin evidencia recuperable | Snapshot inmutable; versión de plantilla preservada; estado trazable | Pruebas de integridad documental | Pendiente | Pendiente |
| LUMII-911 | Backend: validación de consentimiento requerido antes de procedimiento | Validar que consentimientos obligatorios estén firmados antes de completar un encuentro con procedimiento. | Se puede completar encuentro sin consentimiento obligatorio. | Backend | Consent, Office Visits | LUMII-910, LUMII-901 | P0 | L | Consentimiento omitido sin alerta | Backend rechaza completar encuentro con consentimientos obligatorios pendientes | Pruebas de validación + pruebas de negocio | Pendiente | Pendiente |
| LUMII-912 | Frontend: módulo de consentimientos (plantillas, visualización, firma) | Construir vistas para gestionar plantillas, revisar documentos y firmar consentimientos. | No existe interfaz de consentimientos informados en frontend. | Frontend | Consent, UI | LUMII-301, LUMII-302, LUMII-909 | P1 | L | Experiencia de firma deficiente | Vistas móviles y desktop; revisión de documento antes de firmar | Pruebas de UI + E2E móvil/desktop | Pendiente | Pendiente |
| LUMII-913 | Frontend: componente de firma manuscrita (canvas) | Implementar componente de firma capturado en pantalla (táctil, mouse, móvil). | No hay mecanismo de captura de firma en frontend. | Frontend | Consent, UI | LUMII-912, LUMII-308 | P1 | M | Firma no funcional en dispositivos móviles | Firma desde móvil, tablet y computador; datos de firma capturados | Pruebas de componente + pruebas móviles | Pendiente | Pendiente |
| LUMII-914 | Frontend: consentimientos pendientes/aceptados/rechazados | Construir vistas para consultar estado de consentimientos de un paciente. | No hay visibilidad de estado de consentimientos. | Frontend | Consent | LUMII-910, LUMII-912 | P1 | M | Estado de consentimiento no visible | Listado por estado (pendiente, aceptado, rechazado, revocado) | Pruebas de UI + E2E | Pendiente | Pendiente |
| LUMII-915 | ADR: desacoplamiento de módulos clínicos (Office Visits, Procedures, Consent) | Documentar límites de dominio, contratos e interfaces para los tres nuevos módulos clínicos. | Falta de ADRs para módulos clínicos; riesgo de acoplamiento con agenda. | Ambos | Arquitectura, Office Visits, Procedures, Consent | LUMII-501, LUMII-900, LUMII-905, LUMII-909 | P2 | L | Acoplamiento prematuro con agenda | ADRs aprobados; límites claros; módulos extraíbles sin reescribir sistema | Revisión de arquitectura | Pendiente | Pendiente |
| LUMII-916 | Requisitos de seguridad para consentimientos (auditoría, integridad, retención) | Definir requisitos de seguridad: acceso controlado a archivos, auditoría de consulta, integridad documental, política de retención. | Falta de requisitos de seguridad específicos para documentos clínicos. | Ambos | Seguridad, Consent | LUMII-909, LUMII-910 | P0 | M | Documentos expuestos sin control | Documentos no en rutas públicas; URLs con token temporal; auditoría de acceso | Pruebas de seguridad + revisión documental | Pendiente | Pendiente |
| LUMII-917 | Pruebas de seguridad y autorización para Office Visits y Consentimientos | Añadir pruebas de IDOR, tenant isolation, RBAC, validación de consentimiento obligatorio, integridad de snapshots. | Cobertura de seguridad limitada para nuevos módulos clínicos. | Backend | Seguridad, testing | LUMII-802, LUMII-900, LUMII-909 | P1 | M | Falsos negativos en seguridad | Pruebas de seguridad pasan para endpoints de encuentros y consentimientos | PHPUnit seguridad + autorización | Pendiente | Pendiente |
| LUMII-918 | Actualizar planes comerciales con consentimientos y encuentros clínicos | Incluir encuentros clínicos, procedimientos y consentimientos informados en planes Básico, Interoperabilidad y Asistente IA. | No hay definición comercial de los nuevos módulos clínicos. | Producto | Pricing, Producto | LUMII-406, LUMII-602 | P2 | M | Pricing desactualizado | Tres planes actualizados con funcionalidades clínicas definidas | Revisión de producto | Pendiente | Pendiente |
| LUMII-919 | Configuración central de clínica por negocio | Administrar desde una sección coherente la información general, identidad visual, preferencias operativas, usuarios y configuración visible al paciente; persistencia backend y autorización por negocio. | La configuración de clínica está dispersa y no existe edición centralizada de datos generales. | Ambos | SaaS, configuración | LUMII-011 | P1 | L | Cambios de configuración accesibles entre negocios | Parcial: onboarding, datos generales/operativos y preferencias persistidas; gestión de membresías y capacidades conectada, invitaciones/logo pendientes | Pruebas de autorización, persistencia y aislamiento | Parcial | Pendiente; `PRODUCTION_BLOCKER: TEMPORARY_SETTINGS_AUTHORIZATION` |

---

## Matriz funcionalidad ↔ tareas (frontend / backend)

| Funcionalidad | Tareas Frontend | Tareas Backend | Dependencias cruzadas |
|---------------|----------------|----------------|-----------------------|
| Autenticación y sesión | LUMII-307, LUMII-308 | LUMII-004, LUMII-401, LUMII-402, LUMII-204 | Frontend consume endpoints backend |
| Diseño visual / design system | LUMII-301, LUMII-302, LUMII-303, LUMII-304 | — | Backend expone datos; frontend los presenta |
| i18n español / Latam | LUMII-306 | — | Formatos de fechas/monedas consumidos de backend |
| Página pública clínica | LUMII-309, LUMII-308 | LUMII-407, LUMII-001 | Backend provee datos públicos tenant-scoped |
| Manejo de errores | LUMII-307 | LUMII-004 | Backend devuelve códigos HTTP claros |
| Dashboard y visualizaciones | LUMII-310, LUMII-311 | LUMII-009 | Backend provee métricas reales |
| Agenda desacoplada | LUMII-502 | LUMII-405, LUMII-501 | Contratos frontend↔backend definidos |
| Logs SuperAdmin | LUMII-307 (visualización) | LUMII-404 | Backend protege endpoints; frontend solo UI |
| Planes y pricing | — | LUMII-406, LUMII-602, LUMII-918 | Backend valida funcionalidades; frontend UI de planes |
| Auditoría de dependencias | LUMII-203..LUMII-209 | LUMII-201..LUMII-209 | Ambos repos auditan sus dependencias |
| Encuentros clínicos (Office Visits) | LUMII-903, LUMII-904 | LUMII-900, LUMII-901, LUMII-902 | Backend expone API; frontend presenta encuentros |
| Procedimientos (catálogo) | LUMII-907, LUMII-908 | LUMII-905, LUMII-906 | Backend define reglas; frontend selecciona procedimientos |
| Consentimientos informados | LUMII-912, LUMII-913, LUMII-914 | LUMII-909, LUMII-910, LUMII-911 | Backend valida consentimientos; frontend captura firma |

---

## Orden propuesto de implementación

1. **Bloque P0 (seguridad e integridad):** LUMII-001, LUMII-701, LUMII-702, LUMII-201, LUMII-202, LUMII-401, LUMII-402.
2. **Bloque P1 (estabilización y UX):** LUMII-002, LUMII-003, LUMII-004, LUMII-004b, LUMII-005, LUMII-006, LUMII-203..LUMII-209, LUMII-301..LUMII-308, LUMII-404, LUMII-501, LUMII-502, LUMII-503, LUMII-601, LUMII-603, LUMII-801, LUMII-802.
3. **Bloque P2 (comercial y avanzado):** LUMII-008, LUMII-009, LUMII-010, LUMII-011, LUMII-309..LUMII-311, LUMII-406, LUMII-407, LUMII-602.
4. **Nuevo bloque: Encuentros Clínicos, Procedimientos y Consentimientos (P0-P2):** LUMII-900, LUMII-901, LUMII-905, LUMII-909 (P0 modelos); LUMII-902, LUMII-906, LUMII-910, LUMII-911, LUMII-916 (P1 seguridad/validación); LUMII-903, LUMII-904, LUMII-907, LUMII-908, LUMII-912, LUMII-913, LUMII-914 (P1 frontend); LUMII-915, LUMII-917, LUMII-918 (P2 arquitectura/pruebas/comercial).
5. **Bloque P3 (escala e infra):** LUMII-012, LUMII-013, LUMII-014, LUMII-703, LUMII-803.
6. **FUTURO:** LUMII-100..LUMII-104.

---

## Riesgos técnicos

- Cambiar motor de BD (MySQL→PostgreSQL) sin migrar datos existentes puede perder información si el volumen `lumii` se reutiliza sin reconciliar.
- Migración de Axios a ofetch o adopción de pnpm puede romper CI y llamadas API si no se prueba exhaustivamente.
- Desacoplar módulos sin microservicios puede generar complejidad innecesaria si los límites no son claros.
- Pricing y planes sin proveedor de pagos definido quedan como estructura solo; no implementar cobros recurrentes aún.
- Diseño mobile-first requiere pruebas en dispositivos reales; emulador puede no reflejar rendimiento gama media.
- Acoplamiento prematuro entre Office Visits y Agenda: los módulos deben permanecer independientes.
- Firma manuscrita capturada no demuestra por sí sola identidad ni integridad documental; requiere evaluación legal.
- Consentimientos clínicos contienen datos sensibles; requerir aislamiento estricto y auditoría de acceso.
- Modificación de plantillas de consentimiento sin versionado puede invalidar consentimientos históricos.

---

## Decisiones que requieren confirmación

1. Motor de BD definitivo para producción (PostgreSQL validado en QA; compose raíz ajustado pero no desplegado).
2. Gestor de paquetes oficial frontend (npm vs pnpm) — decisión basada en compatibilidad, mantenimiento y seguridad.
3. Migración de Axios a ofetch u otro cliente HTTP — solo si la integración es estable.
4. Alcance exacto del paquete comercial simple con el primer cliente.
5. Contraseña inicial SuperAdmin por variable de entorno en producción (no hardcodear).
6. Librería de gráficos (PrimeVue integrada vs ApexCharts/ECharts separada).
7. Proveedor de notificaciones (email/WhatsApp) y proveedor de pagos para planes superiores.
8. Tipo de firma para consentimientos: manuscrita capturada (v1) vs firma electrónica avanzada (futuro, requiere proveedor).
9. Alcance del catálogo base de procedimientos vs personalización total por clínica.
10. Requisitos legales de consentimiento informado en Colombia y otros mercados (pendiente validación especializada).

---

## Documentos creados o actualizados (por repositorio)

**Lumii-back (`Lumii-back/docs/product/`):**
- `master-backlog.md` (este documento)
- `product-vision.md`
- `architecture-decisions.md`
- `commercial-plans.md`
- `backend-roadmap.md`
- `security-requirements.md`
- `acceptance-criteria.md`
- `design-system.md` (resumen + referencia al frontend)
- `frontend-roadmap.md` (resumen + referencia al frontend)
- `clinical-encounters.md` (diseño del módulo Office Visits)
- `informed-consent.md` (diseño del módulo de consentimientos)
- `procedures-catalog.md` (diseño del catálogo de procedimientos)

**Lumii (`Lumii/docs/product/`):**
- `master-backlog.md` (este documento, sincronizado)
- `product-vision.md`
- `architecture-decisions.md`
- `commercial-plans.md`
- `frontend-roadmap.md`
- `security-requirements.md`
- `acceptance-criteria.md`
- `design-system.md`
- `backend-roadmap.md` (resumen + referencia al backend)
- `clinical-encounters.md` (diseño del módulo Office Visits)
- `informed-consent.md` (diseño del módulo de consentimientos)
- `procedures-catalog.md` (diseño del catálogo de procedimientos)

**Nota de consistencia:** Los documentos canónicos se mantienen sincronizados en ambos repositorios. Cada repositorio incluye una copia completa o una referencia clara con resumen suficiente para que un agente de IA que solo tenga acceso a uno de ellos no pierda contexto global.

---

## Confirmación de restricciones

No se modificó código funcional. No se ejecutaron migraciones destructivas. No se eliminaron volúmenes ni bases de datos. No se hizo deploy. No se hicieron commits ni push. No se cambiaron configuraciones de producción. No se inventaron funcionalidades existentes. Nada se marca como producción si solo fue probado en desarrollo aislado.
