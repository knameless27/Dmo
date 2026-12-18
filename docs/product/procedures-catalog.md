# LUMII — Catálogo de Procedimientos

**Repositorios:** `Lumii-back` y `Lumii`.  
**Estado:** requisitos pendientes de implementar; no modificar código durante esta fase de planificación.

---

## 1. Alcance

Catálogo configurable de procedimientos clínicos por negocio. Cada procedimiento puede requerir uno o varios consentimientos informados dependiendo de su naturaleza, tratamientos asociados o medicamentos involucrados.

No asumir que todos los procedimientos requieren el mismo consentimiento ni que todos los negocios utilizan los mismos procedimientos.

---

## 2. Entidad: Procedimiento (Procedure)

### Atributos

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID / PK | Identificador único |
| business_id | FK | Negocio/clínica (aislamiento multi-tenant) |
| name | texto | Nombre del procedimiento (ej. "Aplicación de medicamento A") |
| description | texto | Descripción del procedimiento |
| category | enum | medicación, odontología, ortodoncia, cirugía, extracción, intervención, otro |
| indications | texto | Indicaciones clínicas del procedimiento |
| active | booleano | Si el procedimiento está disponible para nuevos encuentros |
| estimated_duration | entero | Duración estimada en minutos |
| eligible_professionals | relación | Profesionales habilitados para realizarlo |
| associated_medications | relación | Medicamentos relacionados, si aplica |
| required_consents | relación | Consentimientos requeridos para este procedimiento |
| consent_rules | json | Reglas particulares de consentimiento (configurable) |
| created_by | FK | Usuario que creó el procedimiento |
| created_at, updated_at | timestamps | Auditoría |

### Reglas

- Configurable por negocio: cada clínica define sus propios procedimientos.
- Puede existir un catálogo base con personalización por clínica, sin complejidad innecesaria.
- No hardcodear reglas de consentimiento en el frontend; el backend determina qué consentimientos son requeridos.
- Un procedimiento puede requerir consentimiento general, consentimiento específico por medicamento, o ninguno.

---

## 3. Relación con módulos existentes

| Módulo | Relación | Descripción |
|--------|----------|-------------|
| Negocio | FK `business_id` | Cada procedimiento pertenece a un negocio; aislamiento multi-tenant |
| Profesionales | Relación muchos-a-muchos | Qué profesionales están habilitados para realizar el procedimiento |
| Medicamentos | Relación opcional | Medicamentos asociados al procedimiento |
| Consentimientos | Relación muchos-a-muchos | Qué plantillas de consentimiento requiere el procedimiento |
| Encuentros clínicos | Relación muchos-a-muchos | Procedimientos realizados en un encuentro |

---

## 4. Reglas de consentimiento por procedimiento

Cada procedimiento define qué consentimientos se requieren al ser seleccionado en un encuentro clínico:

| Regla | Descripción |
|-------|-------------|
| Consentimiento general | Requerido para el procedimiento en sí |
| Consentimiento por medicamento | Requerido si el procedimiento implica medicación específica |
| Consentimiento por tratamiento | Requerido si el procedimiento es parte de un tratamiento mayor |
| Sin consentimiento | Algunos procedimientos pueden no requerir consentimiento (configurable) |

Ejemplo:
- "Aplicación de medicamento A" requiere: consentimiento general del procedimiento + consentimiento específico del medicamento.
- "Limpieza dental simple" puede requerir solo consentimiento general o ninguno.

---

## 5. Catálogo base vs personalización por clínica

- **Catálogo base:** conjunto inicial de procedimientos comunes (opcional, semilla inicial).
- **Personalización por clínica:** cada negocio puede activar, desactivar, renombrar o crear procedimientos propios.
- **Sin complejidad innecesaria:** no implementar herencia compleja de procedimientos; cada negocio gestiona su propio catálogo plano.

---

## 6. Operaciones del módulo

| Operación | Descripción | Backend | Frontend |
|-----------|-------------|---------|----------|
| Crear procedimiento | Registrar nuevo procedimiento en el catálogo del negocio | Endpoint + policy | Formulario de procedimiento |
| Editar procedimiento | Actualizar datos del procedimiento | Endpoint + policy | Formulario de edición |
| Desactivar procedimiento | Marcar como inactivo (no eliminar) | Endpoint + policy | Toggle en listado |
| Listar procedimientos | Ver catálogo del negocio con filtros | Endpoint + policy | Listado de procedimientos |
| Asignar consentimientos | Configurar qué consentimientos requiere el procedimiento | Endpoint + policy | Selector de consentimientos |
| Asignar profesionales | Definir qué profesionales pueden realizarlo | Endpoint + policy | Selector de profesionales |
| Asignar medicamentos | Vincular medicamentos relacionados | Endpoint + policy | Selector de medicamentos |

---

## 7. Criterios de aceptación (resumen)

- Cada procedimiento tiene `business_id` válido y pertenece a un solo negocio.
- Los procedimientos son visibles solo dentro del negocio que los creó.
- Un procedimiento puede estar activo o inactivo; los inactivos no aparecen en selectores de encuentros.
- Las reglas de consentimiento se definen en backend y se consumen en frontend.
- Al seleccionar un procedimiento en un encuentro, el sistema determina automáticamente los consentimientos requeridos.
- Un procedimiento puede tener cero, uno o varios consentimientos requeridos.
- Auditoría: quién creó o modificó cada procedimiento.

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no ejecuta migraciones, no crea tablas, no hace commits ni push.
