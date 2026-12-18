# LUMII — Planes Comerciales

**Repositorios:** `Lumii-back` y `Lumii`.  
**Estado:** requisitos pendientes de implementar; no modificar código durante esta fase de planificación.

---

## 1. Alcance

Define los planes de suscripción y reglas de pricing del paquete comercial simple de LUMII. No implementa cobros recurrentes ni proveedores de pagos terceros todavía.

---

## 2. Planes definidos

| Plan | Público objetivo | Precio | Estado | Características clave |
|------|------------------|--------|--------|----------------------|
| Básico | Clínicas pequeñas / consultorios individuales | Por definir | Disponible | Gestión de citas, pacientes, profesionales, servicios básicos, **encuentros clínicos, procedimientos y consentimientos informados** |
| Interoperabilidad | Clínicas que necesitan integrarse con otros sistemas | Por definir | Planificado | Funcionalidades del plan Básico. Intercambio de datos, exportación, integraciones limitadas. |
| Asistente IA | Clínicas que desean automatización con IA | Por definir | Futuro | Funcionalidades de los planes anteriores. Capacidades de asistencia mediante inteligencia artificial. |

---

## 3. Entidades y reglas de pricing

| Entidad | Campos | Notas |
|---------|--------|-------|
| Plan | id, nombre, descripción, precio, moneda, activo | Tres niveles definidos |
| Funcionalidad | id, nombre, código, descripción | Ej. citas, pacientes, exportación, IA |
| Límite | id, funcionalidad_id, valor, unidad | Máximo de pacientes, citas por mes, etc. |
| Suscripción | id, negocio_id, plan_id, fecha_inicio, fecha_fin, estado | Por negocio, no por usuario |
| PlanFuncionalidad | plan_id, funcionalidad_id, incluido, límite_override | Mapeo plan → funcionalidades |

**Reglas:**
- Validación de funcionalidades en backend (no solo frontend).
- Distinción clara: disponible / planificado / futuro.
- Sin cobros recurrentes todavía.
- Suscripciones por negocio (`business_id`).
- Estado de suscripción: activa, vencida, cancelada, pendiente.

---

## 4. Matriz funcionalidad por plan

| Funcionalidad | Básico | Interoperabilidad | Asistente IA |
|---------------|--------|-------------------|--------------|
| Gestión de citas | Sí | Sí | Sí |
| Gestión de pacientes | Sí | Sí | Sí |
| Gestión de profesionales | Sí | Sí | Sí |
| Gestión de servicios | Sí | Sí | Sí |
| Pagos básicos | Sí | Sí | Sí |
| **Encuentros clínicos (Office Visits)** | **Sí** | **Sí** | **Sí** |
| **Catálogo de procedimientos** | **Sí** | **Sí** | **Sí** |
| **Consentimientos informados** | **Sí** | **Sí** | **Sí** |
| Exportación de datos | No | Sí | Sí |
| Integraciones con terceros | No | Limitado | Sí |
| Asistente IA | No | No | Sí |
| Automatización de tareas | No | No | Sí |

---

## 5. Requisitos comerciales

| ID | Requisito | Prioridad | Repositorio | Criterios de aceptación |
|----|-----------|-----------|-------------|-------------------------|
| C-01 | Tres planes definidos: Básico, Interoperabilidad, Asistente IA | P1 | Backend | Entidades de plan, funcionalidad, límite, suscripción implementadas. |
| C-02 | Validación de funcionalidades en backend | P1 | Backend | Backend valida si el negocio activo tiene acceso a una funcionalidad; no solo frontend. |
| C-03 | Sin cobros recurrentes todavía | P1 | Ambos | No implementar proveedores de pagos terceros ni facturación recurrente. |
| C-04 | Distinción disponible / planificado / futuro | P1 | Ambos | Cada funcionalidad marca su estado; no prometer lo que no existe. |
| C-05 | Suscripciones por negocio | P1 | Backend | Una suscripción por negocio, no por usuario; `business_id` como clave. |
| C-06 | Alcance del paquete comercial aceptado por cliente | P2 | Ambos | Documento de alcance aprobado; no inventar funcionalidades. |
| C-07 | Consentimientos informados y encuentros clínicos en núcleo del producto | P1 | Ambos | Encuentros clínicos, procedimientos y consentimientos disponibles en el plan Básico; no exclusivos del plan Asistente IA. |

---

## 6. Endpoints relacionados (pendientes)

- `GET /api/plans` — listar planes disponibles.
- `GET /api/subscriptions` — suscripción del negocio activo.
- `GET /api/features` — funcionalidades disponibles para el negocio activo.
- `POST /api/subscriptions` — cambiar plan (solo administrativo, sin cobro todavía).

---

## 7. Estado actual

- No existen entidades de planes ni pricing en el backend.
- No hay validación de funcionalidades por plan.
- No hay suscripciones por negocio.

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no implementa cobros recurrentes, no hace commits ni push, y no declara como producción nada validado solo en desarrollo aislado.
