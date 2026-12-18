# LUMII — Encuentros Clínicos / Office Visits

**Repositorios:** `Lumii-back` y `Lumii`.  
**Estado:** requisitos pendientes de implementar; no modificar código durante esta fase de planificación.

---

## 1. Alcance

Módulo independiente para gestionar encuentros clínicos (Office Visits / Clinical Encounters). Un encuentro documenta la atención efectivamente prestada a un paciente en una clínica, incluyendo procedimientos realizados o planificados, medicamentos relacionados y consentimientos asociados.

Un encuentro **no es** simplemente una cita: una cita puede existir sin que se realice un procedimiento, y un encuentro puede documentar atención sin cita previa (ej. visita de urgencia, control de seguimiento).

---

## 2. Entidad: Encuentro Clínico (Office Visit / Clinical Encounter)

### Atributos

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID / PK | Identificador único |
| business_id | FK | Negocio/clínica (aislamiento multi-tenant) |
| patient_id | FK | Paciente (módulo Ortho) |
| professional_id | FK | Profesional responsable (módulo Ortho) |
| encounter_date | datetime | Fecha y hora del encuentro |
| reason | texto | Motivo de la visita |
| status | enum | programado, en_curso, completado, cancelado, no_se_presento |
| clinical_notes | texto | Observaciones clínicas del profesional |
| documents | relación | Documentos relacionados (incluyendo consentimientos firmados) |
| created_by | FK | Usuario que creó el encuentro |
| updated_by | FK | Usuario que modificó el encuentro |
| created_at, updated_at | timestamps | Auditoría |

### Relaciones

- **Paciente:** muchos encuentros por paciente; un encuentro pertenece a un paciente.
- **Negocio:** muchos encuentros por negocio; aislamiento estricto por `business_id`.
- **Profesional:** muchos encuentros por profesional; el profesional debe pertenecer al negocio.
- **Procedimientos:** un encuentro tiene cero o más procedimientos (relación many-to-many con detalle).
- **Consentimientos:** un encuentro tiene cero o más consentimientos firmados.
- **Cita (agenda):** relación opcional. Un encuentro puede estar vinculado a una cita, pero no es obligatorio.

---

## 3. Relación con módulos existentes

| Módulo | Relación | Qué se reutiliza | Qué pertenece al nuevo dominio |
|--------|----------|------------------|-------------------------------|
| Pacientes | FK `patient_id` | Datos demográficos, contacto, historial básico | Encounter, motivo, notas clínicas del encuentro |
| Profesionales | FK `professional_id` | Datos del profesional, disponibilidad | Asociación profesional → encuentro |
| Servicios | Referencia opcional | Catálogo de servicios de la clínica | Procedimientos realizados en el encuentro |
| Agenda / Citas | Relación opcional | Cita como origen posible del encuentro | Encounter es independiente de la cita |
| Tratamientos y controles | Referencia opcional | Plan de tratamiento del paciente | El encuentro puede documentar seguimiento de tratamiento |
| Pagos | Referencia opcional | Facturación por servicio | El encuentro puede generar cargo por procedimiento |

---

## 4. Principios de diseño

- **Independencia del módulo de agenda:** un encuentro no requiere cita previa; los límites de dominio deben permitir extraer el módulo sin acoplarlo a citas.
- **Aislamiento multi-tenant:** todas las consultas filtran por `business_id`; nunca aceptar `business_id` del cliente como autoridad.
- **Extensibilidad futura:** el módulo puede evolucionar sin romper pacientes, profesionales, servicios o agenda.
- **No es EMR:** no es un sistema de historias clínicas electrónico; documenta encuentros y procedimientos, no decisiones clínicas ni diagnósticos estructurados.

---

## 5. Operaciones del módulo

| Operación | Descripción | Backend | Frontend |
|-----------|-------------|---------|----------|
| Crear encuentro | Registrar nuevo encuentro para un paciente | Endpoint + policy | Formulario de creación |
| Editar encuentro | Actualizar datos del encuentro (antes de completar) | Endpoint + policy | Formulario de edición |
| Consultar encuentro | Ver detalle con procedimientos y consentimientos | Endpoint + policy | Vista de detalle |
| Listar encuentros | Listar por paciente, negocio, profesional, fecha, estado | Endpoint + policy | Listado con filtros |
| Cancelar encuentro | Marcar como cancelado con motivo | Endpoint + policy | Acción en listado/detalle |
| Agregar procedimiento | Asociar procedimiento al encuentro | Endpoint + policy | Selector de procedimientos |
| Agregar consentimiento | Asociar consentimiento al encuentro | Endpoint + policy | Selector de consentimientos |
| Subir documento | Vincular documento al encuentro | Endpoint + policy | Componente de subida |

---

## 6. Estados del encuentro

| Estado | Significado | Transiciones permitidas |
|--------|-------------|------------------------|
| programado | Encuentro planificado, aún no realizado | → en_curso, → cancelado |
| en_curso | Encuentro en proceso de atención | → completado, → cancelado |
| completado | Atención finalizada, procedimientos documentados | — |
| cancelado | Encuentro cancelado por paciente o clínica | — |
| no_se_presento | Paciente no asistió | — |

---

## 7. Criterios de aceptación (resumen)

- Cada encuentro tiene `business_id` válido y vinculado a membresía activa del usuario.
- Paciente, profesional y negocio pertenecen al mismo `business_id`.
- Un encuentro puede crearse sin cita asociada.
- Los procedimientos de un encuentro se resuelven desde el catálogo de procedimientos del negocio.
- Los consentimientos asociados se validan contra las reglas del procedimiento antes de completar el encuentro.
- No se permite completar un encuentro con consentimientos obligatorios pendientes (configurable por negocio).
- Auditoría: quién creó, modificó o canceló cada encuentro.

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no ejecuta migraciones, no crea tablas, no hace commits ni push.
