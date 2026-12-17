# DMO — Master Backlog

**Propósito:** backlog único, coherente y accionable para DMO Core y DMO Ortho. Permite que un agente de IA que acceda a un solo repositorio (frontend o backend) comprenda el alcance global, las dependencias y el orden de implementación.

**Repositorios:** `Dmo-back` (Laravel 12, PHP 8.4, PostgreSQL) y `Dmo` (Vue 3, Vue CLI 5).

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
| DMO-001 | Reconciliar motor de base de datos y compose | P0 | M | Implementado (Compose usa PostgreSQL) | Pendiente de validar arranque limpio | Ambos |
| DMO-002 | CI validado con PostgreSQL | P0 | M | Implementado (workflows por repo) | Pendiente de ejecutar en GitHub Actions | Ambos |
| DMO-003 | Definir y documentar alcance paquete simple | P1 | S | Pendiente | Pendiente | Producto |
| DMO-004 | Endurecer autenticación y sesión | P1 | L | Implementado no validado | Parcial (QA aislado) | Ambos |
| DMO-004b | Rate limits por tenant en endpoints mutantes | P1 | S | Pendiente | Pendiente | Backend |
| DMO-005 | Eliminar código muerto y roto | P1 | S | Parcial (controladores no referenciados eliminados) | Pendiente de prueba de rutas y revisión completa | Backend |
| DMO-006 | Gaps frontend: 403, selector de negocio, modales | P1 | M | Implementación y pruebas E2E ampliadas | Pendiente ejecución Playwright/CI | Frontend |
| DMO-007 | Suite E2E completa en una invocación | P1 | M | Pendiente | Pendiente | Frontend |
| DMO-008 | Módulo de pagos completo | P2 | L | Implementación parcial | No validado | Backend |
| DMO-009 | Dashboard y reportes reales | P2 | M | Parcial: resumen real de citas/pacientes y agenda diaria conectado; ingresos/consentimientos no conectados | No validado (pruebas añadidas, sin ejecución) | Backend |
| DMO-010 | Notificaciones e integraciones | P2 | L | Pendiente | Pendiente | Ambos |
| DMO-011 | Múltiples negocios por usuario + cambio de negocio | P2 | M | Implementado no validado | No verificado (cache) | Ambos |
| DMO-012 | Cobertura de pruebas y gate de coverage | P3 | M | Pendiente | Pendiente | Ambos |
| DMO-013 | Prueba de concurrencia multi-nodo | P3 | L | Implementado no validado | Parcial (un nodo) | Backend |
| DMO-014 | Backups automatizados y restore drill | P3 | M | Documentado no implementado | Pendiente | DevOps |
| DMO-100 | Módulo EMR / historias clínicas | FUTURO | XL | NO IMPLEMENTADA | NO IMPLEMENTADA | Ambos |
| DMO-101 | Suscripciones y facturación recurrente | FUTURO | L | NO IMPLEMENTADA | NO IMPLEMENTADA | Backend |
| DMO-102 | Verticales DMO Beauty / DMO Business | FUTURO | M | Placeholder | NO IMPLEMENTADA | Ambos |
| DMO-103 | Proveedor de pagos terceros (PCI) | FUTURO | XL | NO IMPLEMENTADA | NO IMPLEMENTADA | Backend |
| DMO-104 | IA / interoperabilidad Colombia | FUTURO | L | NO IMPLEMENTADA | NO IMPLEMENTADA | Backend |

---

## Nuevas tareas — Seguridad (P0)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| DMO-201 | Auditar vulnerabilidades críticas y altas de dependencias | Revisar dependencias frontend y backend (Axios, npm, transitivas, herramientas de compilación) e identificar vulnerabilidades críticas/altas. | Dependencias con vulnerabilidades conocidas sin revisar. | Ambos | Seguridad, dependencias | DMO-001 | P0 | M | Actualizar puede romper compatibilidad | Informe de vulnerabilidades con severidad; ninguna crítica sin justificar | `composer audit`, `npm audit`, reporte documentado | Pendiente | Pendiente |
| DMO-202 | Actualizar paquetes vulnerables a versiones seguras | Actualizar paquetes con vulnerabilidades a versiones seguras y compatibles. | Vulnerabilidades conocidas expuestas. | Ambos | Seguridad, dependencias | DMO-201 | P0 | M | Incompatibilidades de versiones mayores | Todas las pruebas pasan tras actualización; lockfiles actualizados | Suite completa + build frontend | Pendiente | Pendiente |
| DMO-203 | Evaluar migración de Axios a ofetch / cliente HTTP moderno | Estudiar si conviene reemplazar Axios en frontend por ofetch u otro cliente moderno, evaluando compatibilidad con Vue 3 y arquitectura actual. | Axios como devDependency usada en runtime; cliente HTTP anticuado. | Frontend | API client | DMO-201 | P1 | M | Romper llamadas API existentes | Decisión documentada; si se migra, todas las llamadas funcionan | Pruebas E2E de API | Pendiente | Pendiente |
| DMO-204 | Evaluar pnpm como gestor de paquetes frontend | Estudiar adopción de pnpm en frontend (gestor de paquetes, no librería HTTP). Decisión basada en compatibilidad, mantenimiento y seguridad. | Gestión de paquetes con npm; posible mejora en seguridad y reproducibilidad. | Frontend | Tooling | DMO-201 | P1 | S | Cambiar gestor puede romper CI/lockfile | Decisión documentada con justificación; si se adopta, pnpm-lock.yaml reproducible | `npm ci` o `pnpm install` + build | Pendiente | Pendiente |
| DMO-205 | Un único gestor de paquetes oficial por proyecto | Definir y documentar gestor oficial (npm o pnpm) en frontend y composer en backend; eliminar dobles gestores. | Inconsistencia en gestión de dependencias. | Ambos | Tooling | DMO-204 | P1 | XS | Confusión entre desarrolladores | Documentado en README de cada repo; un solo lockfile por proyecto | Revisión de documentos | Pendiente | Pendiente |
| DMO-206 | Generar y mantener lockfiles reproducibles | Garantizar package-lock.json / composer.lock / pnpm-lock.yaml presentes y actualizados; versiones reproducibles. | Falta de reproducibilidad de builds. | Ambos | Tooling | DMO-205 | P1 | S | Lockfiles desactualizados | Lockfiles en repositorio; CI instala con lockfile | `npm ci`, `composer install` | Pendiente | Pendiente |
| DMO-207 | Eliminar dependencias obsoletas o sin uso | Revisar y eliminar paquetes no utilizados (ej. axios en devDependencies usado en runtime, librerías visuales competidoras). | Dependencias muertas aumentan superficie de ataque. | Ambos | Tooling | DMO-201 | P1 | S | Eliminar algo aún usado | Build y pruebas pasan tras eliminación | Build + suite completa | Parcial (Axios está en dependencies; `@iconify/vue` sin uso retirado) | Pendiente |
| DMO-208 | Añadir auditorías de dependencias a CI | Incluir `composer audit` y `npm audit` (o equivalente pnpm) en CI como pasos que fallen en vulnerabilidades críticas/altas. | No hay auditoría automática en CI. | Ambos | CI, seguridad | DMO-201 | P1 | S | CI muy restrictivo bloquea releases | CI ejecuta auditorías; crítico/alto falla el build | Ejecución de CI | Pendiente | Pendiente |
| DMO-209 | Documentar vulnerabilidades no corregibles inmediatamente | Registrar vulnerabilidades que no se puedan parchear ya con justificación, riesgo y mitigación. | Transparencia sobre deuda de seguridad. | Ambos | Seguridad | DMO-201 | P1 | XS | Olvido de riesgos conocidos | Documento de vulnerabilidades conocidas con estado | Revisión periódica | Pendiente | Pendiente |

---

## Nuevas tareas — Frontend y UX/UI (P1)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| DMO-301 | Design system y tokens de diseño | Crear sistema de diseño: tokens de color, tipografía, espaciado, bordes. Estética clínica limpia y profesional. | Falta de coherencia visual; dashboard genérico. | Frontend | UI, diseño | DMO-205 | P1 | M | Sobreingeniería del design system | Tokens definidos; componentes usan tokens; guía de estilos | Revisión visual + pruebas móviles/desktop | Pendiente | Pendiente |
| DMO-302 | Componentes visuales compartidos | Implementar inputs, selects, autocomplete, date pickers, time pickers, modales, dialogs, dropdowns, tabs, toasts, tooltips, data tables, paginación, formularios, validaciones, carga, confirmación. | Componentes dispersos e inconsistentes. | Frontend | UI | DMO-301 | P1 | M | Librerías compiten entre sí | Un solo sistema UI; formularios intuitivos; no librerías visuales duplicadas | Pruebas de componentes + E2E | Pendiente | Pendiente |
| DMO-303 | Evaluar Tailwind CSS + PrimeVue con Vue CLI | Verificar compatibilidad estable de Tailwind + PrimeVue con Vue CLI 5. Documentar impacto si se cambia sistema de compilación. | Stack visual actual anticuado y sin coherencia. | Frontend | UI, build | DMO-301 | P1 | M | Inestabilidad en build | Decisión documentada; si se adopta, build funciona; no múltiples librerías visuales | Build frontend + lint | Pendiente | Pendiente |
| DMO-304 | Layout principal, navegación y sidebar responsive | Construir layout principal con navegación y sidebar adaptados a móviles y escritorio. | Navegación actual básica sin sidebar consistente. | Frontend | Navegación, layout | DMO-301 | P1 | M | UX pobre en móvil | Layout responsive; navegación móvil intuitiva con una mano | Pruebas móviles (390×844) y desktop | Pendiente | Pendiente |
| DMO-305 | Estados de carga, error, vacío y éxito | Estandarizar estados de UI (loading, error, empty, success) en todas las vistas y formularios. | UX inconsistente ante errores y cargas. | Frontend | UI | DMO-302 | P1 | S | Fragmentación de estados | Cada vista maneja los 4 estados de forma consistente | Pruebas de UI + E2E | Pendiente | Pendiente |
| DMO-306 | Simplificación de internacionalización | Eliminar dependencias FR/EN innecesarias; español como idioma principal; formatos para Latinoamérica/Colombia; documentar retiros. | Orientación Canadá/FR-EN obsoleta; acoplamiento innecesario. | Frontend | i18n, localización | DMO-205 | P1 | S | Eliminar algo útil futuro | Solo español activo; formatos CO; sin referencias a Canadá/FR/EN en UI | Pruebas de textos y fechas | Pendiente | Pendiente |
| DMO-307 | Manejo centralizado de errores comprensibles | Sistema centralizado que traduce errores (409 conflicto, 401 sesión expirada, 403 permisos, validación por campo) a mensajes claros. | Mensajes crudos tipo "Request failed with status code 409". | Frontend | API client, UX | DMO-302 | P1 | M | Ocultar errores reales | Errores traducidos; validación por campo; detalles técnicos solo en logs | Pruebas de escenarios de error + E2E | Pendiente | Pendiente |
| DMO-308 | Estrategia mobile-first transversal | Diseñar toda la app primero para móviles: navegación una mano, áreas táctiles, tablas adaptadas, modales, calendario móvil, sin scroll horizontal. | Diseño centrado en escritorio; UX pobre en móvil. | Frontend | UX, todos los módulos | DMO-304 | P1 | M | Rendimiento en gama media | Pruebas visuales y funcionales móviles y desktop; rendimiento aceptable | Pruebas móviles + desktop | Pendiente | Pendiente |
| DMO-309 | Página pública de cada clínica | Página pública estándar, elegante, configurable: nombre, logo, descripción, servicios, profesionales, contacto, dirección, horarios. Separar de app administrativa. | No existe presencia pública por clínica. | Frontend | Módulo público | DMO-301, DMO-304 | P2 | M | Mezclar datos públicos y privados | URLs públicas por clínica; responsive; SEO básico; datos solo del negocio correspondiente | Pruebas de página pública + E2E móvil | Pendiente | Pendiente |
| DMO-310 | Librería de gráficos y visualizaciones | Evaluar PrimeVue vs ApexCharts/ECharts; incorporar gráficos de ingresos, evolución pacientes, actividad clínica, tratamientos, finanzas. | No hay visualizaciones de datos. | Frontend | Dashboard, reportes | DMO-301, DMO-009 | P2 | M | Librería demasiado pesada | Gráficos limpios, responsive, datos del backend con aislamiento por negocio | Pruebas de renderizado + datos reales | Pendiente | Pendiente |
| DMO-311 | Dashboards con métricas reales | Implementar dashboards con indicadores: pacientes, citas, ingresos, actividad, tratamientos. Datos reales, no estáticos. | Dashboard actual devuelve solo nombre de usuario. | Frontend | Dashboard | DMO-009, DMO-310 | P2 | M | Mostrar datos sin backend | Parcial: citas y pacientes persistidos, resumen diario y semana aislado por negocio; faltan ingresos, tratamientos, actividad clínica real y QA | Pruebas de integración + E2E | Parcial | Pendiente |

---

## Nuevas tareas — Backend (P0-P2)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| DMO-401 | Deshabilitar registro público de usuarios | Eliminar/deshabilitar registro público en rutas backend; frontend sin registro; alta solo por mecanismo administrativo autorizado. | Registro público expuesto permite cuentas no autorizadas. | Backend | Auth | DMO-004 | P0 | S | Usuarios ya registrados antes del cambio | Rutas públicas de registro devuelven 404/403; no hay endpoints alternativos de registro | Pruebas de auth (registro rechazado) | Ruta/controlador API retirados con prueba 404; formulario de login y registro de la página de citas retirados; confirmación CI pendiente | Parcial |
| DMO-402 | Usuario inicial SuperAdmin vía seeder idempotente | Seeder/bootstrap para crear admin@admin.admin con contraseña por variable de entorno (no hardcodeada), rol SuperAdmin, idempotente, no sobrescribe existentes, cambio de contraseña primer acceso. | No hay cuenta administrativa inicial controlada. | Backend | Auth, usuarios | DMO-401 | P0 | M | Credenciales inseguras por defecto | Seeder idempotente; contraseña por env; cambio obligatorio primer acceso; documentado dev/prod | Pruebas de seeder + prueba de cambio de contraseña | Pendiente | Pendiente |
| DMO-403 | Validar y actualizar dependencias backend | Auditar paquetes PHP/Composer; actualizar vulnerables; mantener compatibilidad Laravel 12 / PHP 8.4. | Posibles vulnerabilidades en dependencias backend. | Backend | Dependencias | DMO-201 | P0 | M | Romper compatibilidad | `composer audit` limpio de críticas/altas; pruebas pasan | PHPUnit + composer audit | Pendiente | Pendiente |
| DMO-404 | Sistema de logs para SuperAdmin | Módulo de logs solo SuperAdmin: errores, excepciones, fallos auth, acciones admin, seguridad. Backend centraliza eventos; frontend sección con filtros, paginación, búsqueda. Protegido solo SuperAdmin; no exponer secretos. | No hay visibilidad operativa para SuperAdmin. | Backend | Logs, admin | DMO-004, DMO-402 | P1 | M | Exponer datos sensibles en logs | Endpoints solo SuperAdmin; sin contraseñas/tokens en logs; retención definida; registro de accesos a logs | Pruebas de autorización + pruebas de logs | Pendiente | Pendiente |
| DMO-405 | Desacoplar módulo de agenda (límites de dominio) | Separar controladores, casos de uso, servicios, modelos y persistencia de agenda. Contratos claros; evitar consultas directas entre módulos; mantener aislamiento por negocio. Arquitectura monolito modular extraíble. | Acoplamiento entre agenda y otros módulos; difícil extracción futura. | Backend | Agenda, arquitectura | DMO-001, DMO-005 | P1 | L | Sobreingeniería prematura | Contratos documentados; sin imports circulares; agenda puede extraerse sin reescribir sistema | Pruebas de aislamiento de agenda + tenant | Pendiente | Pendiente |
| DMO-406 | Entidades y reglas de pricing y planes | Definir entidades: planes (Básico, Interoperabilidad, Asistente IA), funcionalidades, límites, suscripciones. Reglas de validación de permisos desde backend, no solo frontend. No cobros recurrentes aún. | No hay estructura comercial de planes ni autorización de funcionalidades. | Backend | Producto, pricing | DMO-003 | P2 | L | Mezclar pricing con funcionalidades inexistentes | Entidades y relaciones definidas; validación de funcionalidades en backend; distinción disponible/planificado/futuro | Pruebas de modelo de planes + autorización | Pendiente | Pendiente |
| DMO-407 | Endpoints para página pública de clínica | Recursos backend para datos públicos de clínica: nombre, logo, descripción, servicios, profesionales, contacto, dirección, horarios. Datos solo del negocio correspondiente. | Backend no expone datos públicos por clínica. | Backend | Módulo público | DMO-001, DMO-309 | P2 | M | Exponer datos privados | Endpoints públicos filtran solo datos autorizados; tenant-scoped | Pruebas de tenant isolation + endpoints públicos | Pendiente | Pendiente |

---

## Nuevas tareas — Arquitectura (P1-P2)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| DMO-501 | ADR: desacoplamiento de módulos y extracción futura | Documentar decisiones arquitectónicas: límites de dominio, contratos, interfaces, eventos, separación presentación/negocio/persistencia. No microservicios todavía. | Falta de ADRs actualizados para modularidad. | Ambos | Arquitectura | DMO-001 | P1 | L | Complejidad distribuida prematura | ADRs aprobados; límites claros; agenda como módulo piloto de extracción | Revisión de arquitectura | Pendiente | Pendiente |
| DMO-502 | Separar lógica de negocio, presentación y acceso a datos (frontend) | Separar módulo de agenda de componentes globales; evitar dependencias directas con pacientes/profesionales/ servicios; definir servicios y eventos. | Acoplamiento visual entre módulos frontend. | Frontend | Agenda, UI | DMO-301, DMO-501 | P1 | M | Imports circulares | Agenda no depende directamente de componentes de otros módulos; pruebas de aislamiento | Pruebas de módulos frontend | Pendiente | Pendiente |
| DMO-503 | Matriz funcionalidad ↔ tareas frontend/backend | Matriz que relaciona cada funcionalidad con tareas de frontend y backend, responsabilidades y dependencias. | Falta de visibilidad de quién hace qué. | Ambos | Arquitectura, backlog | Todos | P1 | S | Matriz desactualizada | Matriz completa y revisable; un agente de un solo repo entiende su alcance | Revisión cruzada | Pendiente | Pendiente |

---

## Nuevas tareas — Producto y comercial (P1-P2)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| DMO-601 | Documentar visión de producto DMO | Visión clara: qué es DMO, objetivo, módulos existentes y pendientes, responsabilidades frontend/backend, dependencias, decisiones tomadas, falta para comercial/piloto/producción. | Falta de visión unificada entre repositorios. | Ambos | Producto | Todos | P1 | S | Visión desactualizada | Documento leído por agente de un solo repo sin pérdida de contexto | Revisión de consistencia | Pendiente | Pendiente |
| DMO-602 | Definir planes comerciales (Básico, Interoperabilidad, Asistente IA) | Estructurar tres niveles con capacidades incluidas; diferenciar disponibles/planificados/futuro; no inventar integraciones clínicas; backend valida permisos. | No hay estructura de pricing ni autorización de funcionalidades. | Backend | Producto, pricing | DMO-003, DMO-406 | P2 | L | Pricing solo visual sin backend | Tres planes definidos; entidades y reglas de límites; validación en backend; sin cobros recurrentes aún | Pruebas de modelo comercial | Pendiente | Pendiente |
| DMO-603 | Definir alcance paquete comercial simple | Confirmar con cliente qué funcionalidades forman el paquete simple; no inventar alcance. | Alcance comercial no definido. | Producto | Todos | DMO-003 | P1 | S | Alcance asumido sin evidencia | Documento de alcance aceptado; mapeado a estados de funcionalidad | Revisión de producto | Pendiente | Pendiente |

---

## Nuevas tareas — Infraestructura y DevOps (P0-P3)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| DMO-701 | Ajustar compose raíz a PostgreSQL con puerto no conflictivo | Compose raíz usa PostgreSQL (puerto 5433 host / 5432 interno) para no chocar con contenedor existente en 5432. | Compose raíz aún usa MySQL 8.4. | Backend | DevOps, DB | DMO-001 | P0 | S | Puerto en uso | `docker compose config --quiet` válido; backend conecta a `database:5432` | Arranque de stack + migrate | Implementado (compose) | No ejecutado (no deploy) |
| DMO-702 | Reconstruir imagen backend con pdo_pgsql | Backend necesita extensión pdo_pgsql instalada para conectar a PostgreSQL. | Error could not find driver (pgsql). | Backend | DevOps | DMO-701 | P0 | XS | Imagen no reconstruida | `php -m` incluye pdo_pgsql; migraciones ejecutan | PHPUnit contra PostgreSQL | Pendiente | Pendiente |
| DMO-703 | CD / despliegue a staging y producción | Pipeline de CD con entorno staging, TLS, secretos gestionados, backups automatizados, restore drill. | No hay despliegue ni infra de producción. | Backend | DevOps | DMO-001, DMO-002, DMO-014 | P3 | L | Despliegue sin pruebas | Staging desplegado; backups programados; restore probado; TLS en producción | Drill de restore + pruebas en staging | Pendiente | Pendiente |

---

## Nuevas tareas — Calidad y testing (P1-P3)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| DMO-801 | Pruebas visuales y funcionales móviles y desktop | Añadir pruebas Playwright para resoluciones móviles y desktop en todas las vistas nuevas y existentes. | Cobertura móvil insuficiente; business-switch/cache no verificados. | Frontend | Testing, UX | DMO-308, DMO-007 | P1 | M | Pruebas frágiles | Suite E2E pasa en móvil y desktop; business-switch y cache invalidation verificados | Playwright móvil + desktop | Pendiente | Pendiente |
| DMO-802 | Pruebas de seguridad y autorización | Añadir pruebas de seguridad: IDOR, tenant isolation, RBAC, rate limits, logs SuperAdmin, errores. | Cobertura de seguridad limitada. | Backend | Seguridad, testing | DMO-004b, DMO-404 | P1 | M | Falsos negativos | Pruebas de seguridad pasan; cobertura de endpoints mutantes | PHPUnit seguridad + autorización | Pendiente | Pendiente |
| DMO-803 | Gate de cobertura en CI | Configurar cobertura y gate en CI para backend y frontend. | No hay gate de cobertura. | Ambos | Testing, CI | DMO-002, DMO-012 | P3 | M | Gate muy estricto bloquea | CI mide y reporta cobertura; umbral definido | Reporte de cobertura en CI | Pendiente | Pendiente |

---

## Nuevas tareas — Encuentros Clínicos, Procedimientos y Consentimientos Informados (P0-P2)

| ID | Nombre | Descripción | Problema que resuelve | Repo | Módulos | Deps | Prioridad | Complejidad | Riesgo | Criterios de aceptación | Pruebas | Estado impl. | Estado val. |
|----|--------|-------------|----------------------|------|---------|------|-----------|-------------|--------|------------------------|---------|--------------|-------------|
| DMO-900 | Backend: modelo y migración de Office Visits / Clinical Encounters | Crear modelo, migración y factores de negocio para encuentros clínicos (paciente, profesional, negocio, fecha, motivo, estado, notas clínicas). | No existe módulo de encuentros clínicos independiente de la agenda. | Backend | Office Visits | DMO-001, DMO-405 | P0 | L | Acoplamiento prematuro con agenda | Modelo definido; aislamiento por business_id; relación opcional con cita | Pruebas de modelo + tenant isolation | Pendiente | Pendiente |
| DMO-901 | Backend: controladores y endpoints de Office Visits | Implementar endpoints CRUD para encuentros clínicos: crear, editar, consultar, listar, cancelar. | Falta de API para gestionar encuentros clínicos. | Backend | Office Visits | DMO-900 | P0 | L | Endpoints expuestos sin autorización | Endpoints protegidos por auth:sanctum y business.context; validación de entrada | PHPUnit endpoints + pruebas de autorización | Pendiente | Pendiente |
| DMO-902 | Backend: policies y autorización para Office Visits | Definir policies para encuentros clínicos por rol (owner, admin, professional, receptionist). | Sin control de acceso granular en encuentros clínicos. | Backend | Office Visits, Seguridad | DMO-900, DMO-004 | P1 | M | Autorización insuficiente | Policies probadas por rol; IDOR bloqueado | Pruebas de policies + IDOR | Pendiente | Pendiente |
| DMO-903 | Frontend: módulo Office Visits (vistas y componentes) | Construir vistas de creación, edición, listado y detalle de encuentros clínicos. | No existe interfaz para encuentros clínicos en frontend. | Frontend | Office Visits, UI | DMO-301, DMO-302, DMO-901 | P1 | L | UX inconsistente con módulos existentes | Vistas móviles y desktop; estados loading/error/vacío/success | Pruebas de UI + E2E móvil/desktop | Pendiente | Pendiente |
| DMO-904 | Frontend: servicios API para Office Visits | Implementar servicios Axios para consumir endpoints de encuentros clínicos. | No hay capa de servicios para encuentros clínicos. | Frontend | Office Visits, API client | DMO-901, DMO-307 | P1 | M | Errores de API no manejados | Manejo centralizado de errores 401/403/409 | Pruebas de integración API | Pendiente | Pendiente |
| DMO-905 | Backend: catálogo de procedimientos (modelo, migración, endpoints) | Crear modelo de procedimiento con business_id, categoría, duración, profesionales habilitados, consentimientos requeridos. | No existe catálogo configurable de procedimientos por negocio. | Backend | Procedures | DMO-001, DMO-405 | P0 | L | Reglas de consentimiento hardcodeadas | Reglas de consentimiento en backend, no en frontend; multi-tenant | Pruebas de modelo + tenant isolation | Pendiente | Pendiente |
| DMO-906 | Backend: reglas de consentimiento por procedimiento | Definir relación configurable entre procedimientos, tratamientos, medicamentos y consentimientos. | No hay forma de determinar qué consentimientos requiere un procedimiento. | Backend | Procedures, Consent | DMO-905 | P1 | M | Reglas incompletas o ambiguas | Reglas configurables por negocio; procedimiento determina consentimientos requeridos | Pruebas de reglas de consentimiento | Pendiente | Pendiente |
| DMO-907 | Frontend: catálogo de procedimientos (gestión por negocio) | Construir vistas para crear, editar, activar/desactivar procedimientos por negocio. | No existe interfaz para gestionar catálogo de procedimientos. | Frontend | Procedures, UI | DMO-301, DMO-302, DMO-905 | P1 | M | Datos inconsistentes entre negocio | Catálogo filtrado por negocio activo | Pruebas de UI + E2E | Pendiente | Pendiente |
| DMO-908 | Frontend: selección de procedimientos en encuentro clínico | Componente para seleccionar procedimientos al crear/editar un encuentro; calcular consentimientos requeridos. | No hay vinculación entre procedimientos y encuentros clínicos en frontend. | Frontend | Office Visits, Procedures | DMO-903, DMO-907, DMO-906 | P1 | M | Consentimientos requeridos no visibles | Al seleccionar procedimiento, sistema muestra consentimientos necesarios | Pruebas de flujo + E2E | Pendiente | Pendiente |
| DMO-909 | Backend: plantillas de consentimiento (modelo, migración, endpoints) | Crear modelo de plantilla de consentimiento con versionado, contenido, versión, estado activo. | No existe módulo de plantillas de consentimiento informado. | Backend | Consent | DMO-001 | P0 | L | Contenido de plantilla modificable sin versión | Plantillas versionadas; modificación crea nueva versión; consentimientos firmados inmutables | Pruebas de modelo + versionado | Pendiente | Pendiente |
| DMO-910 | Backend: registro de consentimiento firmado (evidencia inmutable) | Crear modelo de consentimiento firmado con snapshot de contenido, versión, firma, fecha, estado. | No hay registro de quién firmó, cuándo y qué versión aceptó. | Backend | Consent | DMO-909, DMO-900 | P0 | L | Firma sin evidencia recuperable | Snapshot inmutable; versión de plantilla preservada; estado trazable | Pruebas de integridad documental | Pendiente | Pendiente |
| DMO-911 | Backend: validación de consentimiento requerido antes de procedimiento | Validar que consentimientos obligatorios estén firmados antes de completar un encuentro con procedimiento. | Se puede completar encuentro sin consentimiento obligatorio. | Backend | Consent, Office Visits | DMO-910, DMO-901 | P0 | L | Consentimiento omitido sin alerta | Backend rechaza completar encuentro con consentimientos obligatorios pendientes | Pruebas de validación + pruebas de negocio | Pendiente | Pendiente |
| DMO-912 | Frontend: módulo de consentimientos (plantillas, visualización, firma) | Construir vistas para gestionar plantillas, revisar documentos y firmar consentimientos. | No existe interfaz de consentimientos informados en frontend. | Frontend | Consent, UI | DMO-301, DMO-302, DMO-909 | P1 | L | Experiencia de firma deficiente | Vistas móviles y desktop; revisión de documento antes de firmar | Pruebas de UI + E2E móvil/desktop | Pendiente | Pendiente |
| DMO-913 | Frontend: componente de firma manuscrita (canvas) | Implementar componente de firma capturado en pantalla (táctil, mouse, móvil). | No hay mecanismo de captura de firma en frontend. | Frontend | Consent, UI | DMO-912, DMO-308 | P1 | M | Firma no funcional en dispositivos móviles | Firma desde móvil, tablet y computador; datos de firma capturados | Pruebas de componente + pruebas móviles | Pendiente | Pendiente |
| DMO-914 | Frontend: consentimientos pendientes/aceptados/rechazados | Construir vistas para consultar estado de consentimientos de un paciente. | No hay visibilidad de estado de consentimientos. | Frontend | Consent | DMO-910, DMO-912 | P1 | M | Estado de consentimiento no visible | Listado por estado (pendiente, aceptado, rechazado, revocado) | Pruebas de UI + E2E | Pendiente | Pendiente |
| DMO-915 | ADR: desacoplamiento de módulos clínicos (Office Visits, Procedures, Consent) | Documentar límites de dominio, contratos e interfaces para los tres nuevos módulos clínicos. | Falta de ADRs para módulos clínicos; riesgo de acoplamiento con agenda. | Ambos | Arquitectura, Office Visits, Procedures, Consent | DMO-501, DMO-900, DMO-905, DMO-909 | P2 | L | Acoplamiento prematuro con agenda | ADRs aprobados; límites claros; módulos extraíbles sin reescribir sistema | Revisión de arquitectura | Pendiente | Pendiente |
| DMO-916 | Requisitos de seguridad para consentimientos (auditoría, integridad, retención) | Definir requisitos de seguridad: acceso controlado a archivos, auditoría de consulta, integridad documental, política de retención. | Falta de requisitos de seguridad específicos para documentos clínicos. | Ambos | Seguridad, Consent | DMO-909, DMO-910 | P0 | M | Documentos expuestos sin control | Documentos no en rutas públicas; URLs con token temporal; auditoría de acceso | Pruebas de seguridad + revisión documental | Pendiente | Pendiente |
| DMO-917 | Pruebas de seguridad y autorización para Office Visits y Consentimientos | Añadir pruebas de IDOR, tenant isolation, RBAC, validación de consentimiento obligatorio, integridad de snapshots. | Cobertura de seguridad limitada para nuevos módulos clínicos. | Backend | Seguridad, testing | DMO-802, DMO-900, DMO-909 | P1 | M | Falsos negativos en seguridad | Pruebas de seguridad pasan para endpoints de encuentros y consentimientos | PHPUnit seguridad + autorización | Pendiente | Pendiente |
| DMO-918 | Actualizar planes comerciales con consentimientos y encuentros clínicos | Incluir encuentros clínicos, procedimientos y consentimientos informados en planes Básico, Interoperabilidad y Asistente IA. | No hay definición comercial de los nuevos módulos clínicos. | Producto | Pricing, Producto | DMO-406, DMO-602 | P2 | M | Pricing desactualizado | Tres planes actualizados con funcionalidades clínicas definidas | Revisión de producto | Pendiente | Pendiente |
| DMO-919 | Configuración central de clínica por negocio | Administrar desde una sección coherente la información general, identidad visual, preferencias operativas, usuarios y configuración visible al paciente; persistencia backend y autorización por negocio. | La configuración de clínica está dispersa y no existe edición centralizada de datos generales. | Ambos | SaaS, configuración | DMO-011 | P1 | L | Cambios de configuración accesibles entre negocios | Parcial: onboarding, datos generales/operativos y preferencias persistidas; gestión de membresías y capacidades conectada, invitaciones/logo pendientes | Pruebas de autorización, persistencia y aislamiento | Parcial | Pendiente; `PRODUCTION_BLOCKER: TEMPORARY_SETTINGS_AUTHORIZATION` |

---

## Matriz funcionalidad ↔ tareas (frontend / backend)

| Funcionalidad | Tareas Frontend | Tareas Backend | Dependencias cruzadas |
|---------------|----------------|----------------|-----------------------|
| Autenticación y sesión | DMO-307, DMO-308 | DMO-004, DMO-401, DMO-402, DMO-204 | Frontend consume endpoints backend |
| Diseño visual / design system | DMO-301, DMO-302, DMO-303, DMO-304 | — | Backend expone datos; frontend los presenta |
| i18n español / Latam | DMO-306 | — | Formatos de fechas/monedas consumidos de backend |
| Página pública clínica | DMO-309, DMO-308 | DMO-407, DMO-001 | Backend provee datos públicos tenant-scoped |
| Manejo de errores | DMO-307 | DMO-004 | Backend devuelve códigos HTTP claros |
| Dashboard y visualizaciones | DMO-310, DMO-311 | DMO-009 | Backend provee métricas reales |
| Agenda desacoplada | DMO-502 | DMO-405, DMO-501 | Contratos frontend↔backend definidos |
| Logs SuperAdmin | DMO-307 (visualización) | DMO-404 | Backend protege endpoints; frontend solo UI |
| Planes y pricing | — | DMO-406, DMO-602, DMO-918 | Backend valida funcionalidades; frontend UI de planes |
| Auditoría de dependencias | DMO-203..DMO-209 | DMO-201..DMO-209 | Ambos repos auditan sus dependencias |
| Encuentros clínicos (Office Visits) | DMO-903, DMO-904 | DMO-900, DMO-901, DMO-902 | Backend expone API; frontend presenta encuentros |
| Procedimientos (catálogo) | DMO-907, DMO-908 | DMO-905, DMO-906 | Backend define reglas; frontend selecciona procedimientos |
| Consentimientos informados | DMO-912, DMO-913, DMO-914 | DMO-909, DMO-910, DMO-911 | Backend valida consentimientos; frontend captura firma |

---

## Orden propuesto de implementación

1. **Bloque P0 (seguridad e integridad):** DMO-001, DMO-701, DMO-702, DMO-201, DMO-202, DMO-401, DMO-402.
2. **Bloque P1 (estabilización y UX):** DMO-002, DMO-003, DMO-004, DMO-004b, DMO-005, DMO-006, DMO-203..DMO-209, DMO-301..DMO-308, DMO-404, DMO-501, DMO-502, DMO-503, DMO-601, DMO-603, DMO-801, DMO-802.
3. **Bloque P2 (comercial y avanzado):** DMO-008, DMO-009, DMO-010, DMO-011, DMO-309..DMO-311, DMO-406, DMO-407, DMO-602.
4. **Nuevo bloque: Encuentros Clínicos, Procedimientos y Consentimientos (P0-P2):** DMO-900, DMO-901, DMO-905, DMO-909 (P0 modelos); DMO-902, DMO-906, DMO-910, DMO-911, DMO-916 (P1 seguridad/validación); DMO-903, DMO-904, DMO-907, DMO-908, DMO-912, DMO-913, DMO-914 (P1 frontend); DMO-915, DMO-917, DMO-918 (P2 arquitectura/pruebas/comercial).
5. **Bloque P3 (escala e infra):** DMO-012, DMO-013, DMO-014, DMO-703, DMO-803.
6. **FUTURO:** DMO-100..DMO-104.

---

## Riesgos técnicos

- Cambiar motor de BD (MySQL→PostgreSQL) sin migrar datos existentes puede perder información si el volumen `dmo` se reutiliza sin reconciliar.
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

**Dmo-back (`Dmo-back/docs/product/`):**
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

**Dmo (`Dmo/docs/product/`):**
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
