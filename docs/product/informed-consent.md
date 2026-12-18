# LUMII — Consentimientos Informados

**Repositorios:** `Lumii-back` y `Lumii`.  
**Estado:** requisitos pendientes de implementar; no modificar código durante esta fase de planificación.

---

## 1. Alcance

Módulo de consentimientos informados que permite crear plantillas, asociarlas a procedimientos, tratamientos y medicamentos, registrar firmas (manuscritas o futuras firmas electrónicas), y conservar evidencia inmutable del acto de aceptación.

Este es el requisito central identificado tras la reunión con la potencial cliente.

---

## 2. Entidad: Plantilla de Consentimiento (Consent Template)

### Atributos

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID / PK | Identificador único |
| business_id | FK | Negocio/clínica (configurable por clínica) |
| name | texto | Nombre de la plantilla (ej. "Consentimiento extracción dental") |
| category | enum | procedimiento, tratamiento, medicamento, general |
| version | entero | Número de versión (incremental) |
| content | texto / HTML | Contenido del documento presentado al paciente |
| is_mandatory | booleano | Si es obligatorio para el procedimiento asociado |
| applies_to_procedures | relación | Procedimientos que requieren este consentimiento |
| applies_to_treatments | relación | Tratamientos que requieren este consentimiento |
| applies_to_medications | relación | Medicamentos que requieren este consentimiento |
| active | booleano | Si la plantilla está activa para nuevos consentimientos |
| created_by | FK | Usuario que creó la plantilla |
| created_at, updated_at | timestamps | Auditoría |

### Reglas

- Una plantilla puede tener múltiples versiones; cada versión es inmutable una vez publicada.
- La modificación de una plantilla crea una nueva versión; los consentimientos firmados conservan la versión original.
- Configurable por negocio: cada clínica tiene sus propias plantillas.
- No hardcodear reglas de consentimiento en el frontend; el backend determina qué consentimientos son requeridos.

---

## 3. Entidad: Consentimiento Firmado (Signed Consent)

### Atributos

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | UUID / PK | Identificador único |
| business_id | FK | Negocio/clínica |
| patient_id | FK | Paciente que da el consentimiento |
| encounter_id | FK | Encuentro clínico asociado |
| template_id | FK | Plantilla utilizada |
| template_version | entero | Versión de la plantilla en el momento de la firma |
| content_snapshot | texto / HTML | Copia inmutable del contenido presentado al paciente |
| signature_data | texto / blob | Datos de la firma (imagen base64, coordenadas canvas, etc.) |
| signature_type | enum | paciente, representante, acudiente, tutor_legal |
| signed_by | texto | Nombre de quien firmó |
| signed_at | datetime | Fecha y hora de la firma |
| status | enum | pendiente, aceptado, rechazado, revocado, expirado |
| presented_by | FK | Usuario (profesional) que presentó el consentimiento |
| ip_address | texto | IP desde la cual se firmó (auditoría) |
| user_agent | texto | Navegador/dispositivo (auditoría) |
| created_at, updated_at | timestamps | Auditoría |

### Reglas

- Cada consentimiento firmado conserva una copia inmutable de la versión y contenido presentado.
- La modificación posterior de una plantilla no altera consentimientos ya firmados.
- Estados: pendiente → aceptado / rechazado; aceptado → revocado (configurable).
- Un consentimiento rechazado bloquea el procedimiento asociado si es obligatorio.

---

## 4. Operaciones del módulo

| Operación | Descripción | Backend | Frontend |
|-----------|-------------|---------|----------|
| Crear plantilla | Definir nueva plantilla de consentimiento | Endpoint + policy | Formulario de plantilla |
| Editar plantilla | Crear nueva versión de plantilla existente | Endpoint + policy | Editor de plantilla |
| Listar plantillas | Ver plantillas activas del negocio | Endpoint + policy | Listado de plantillas |
| Asociar plantilla a procedimiento | Configurar qué consentimientos requiere un procedimiento | Endpoint + policy | Configuración de procedimiento |
| Generar consentimiento para encuentro | Crear registros de consentimiento pendientes | Endpoint + policy | Automático al seleccionar procedimiento |
| Revisar consentimiento | Paciente ve el documento antes de firmar | Endpoint + policy | Vista de documento |
| Firmar consentimiento | Registrar firma y aceptación | Endpoint + policy | Componente de firma (canvas/táctil) |
| Rechazar consentimiento | Registrar rechazo del paciente | Endpoint + policy | Botón de rechazo |
| Consultar historial | Ver consentimientos de un paciente | Endpoint + policy | Historial de consentimientos |
| Descargar documento firmado | Obtener copia del consentimiento con firma | Endpoint + policy | Botón de descarga/visualización |

---

## 5. Flujo de firma

1. El profesional abre o crea un encuentro clínico para un paciente.
2. Selecciona los procedimientos realizados o planificados.
3. El sistema consulta las reglas configuradas (procedimiento → tratamientos → medicamentos → consentimientos).
4. Se identifican los consentimientos requeridos para el encuentro.
5. El paciente o representante revisa los documentos.
6. El paciente firma o rechaza cada consentimiento.
7. El sistema registra la evidencia y conserva la versión firmada (inmutable).
8. El profesional puede consultar el estado de los consentimientos.
9. El encuentro queda registrado con sus procedimientos y documentos asociados.

---

## 6. Escenarios de borde

| Escenario | Comportamiento definido |
|-----------|------------------------|
| Paciente rechaza un consentimiento obligatorio | El procedimiento asociado no puede marcarse como realizado; el encuentro no puede completarse sin excepción documentada. |
| Falta una firma obligatoria | El encuentro puede guardarse como borrador pero no completarse; alerta visual al profesional. |
| Se modifica el procedimiento | Se recalculan los consentimientos requeridos; los ya firmados para procedimientos removidos se mantienen como históricos. |
| Se modifica el medicamento | Se recalculan los consentimientos relacionados con medicamentos. |
| Se cancela el encuentro | Los consentimientos firmados se conservan como evidencia; el encuentro pasa a estado cancelado. |
| Consentimiento expirado o revocado | Se marca como tal; se requiere nuevo consentimiento para ejecutar el procedimiento. |
| Paciente requiere representante legal | El consentimiento se registra con `signature_type = representante` y datos del representante. |

---

## 7. Seguridad, privacidad y auditoría

- **Aislamiento estricto por negocio:** todos los consentimientos filtran por `business_id`.
- **Autorización por roles:** solo profesionales autorizados pueden presentar consentimientos; solo pacientes o representantes pueden firmar.
- **Protección de documentos:** archivos no en rutas públicas; URLs firmadas o con token de acceso temporal.
- **Almacenamiento seguro:** documentos cifrados en reposo; acceso controlado mediante backend.
- **Auditoría de consulta y modificación:** registro de quién accedió a cada consentimiento y cuándo.
- **Integridad documental:** copia inmutable del contenido y versión en cada consentimiento firmado.
- **Protección contra modificación posterior a la firma:** el `content_snapshot` y `template_version` son inmutables tras la firma.
- **Política de retención:** definir tiempo de conservación de consentimientos firmados (por regulación local).
- **Registro de versiones:** cada plantilla versionada; cada consentimiento referencia su versión.
- **Protección de datos de representantes:** datos del representante legal almacenados con mismo nivel de protección que el paciente.
- **No almacenar en rutas públicas:** ningún documento clínico accesible por URL permanente sin autorización.
- **No registrar clínica en logs técnicos:** logs de auditoría separados de logs técnicos; sin información clínica innecesaria en logs.

---

## 8. Consideraciones legales pendientes (Colombia y otros mercados)

- Validar si la firma manuscrita capturada en pantalla cumple requisitos legales de consentimiento informado en cada jurisdicción.
- Determinar si se requiere firma electrónica avanzada o calificada para ciertos procedimientos.
- Definir política de retención de documentos clínicos según normativa local (ej. ley de datos personales en Colombia).
- Confirmar requisitos de información que debe incluirse en cada plantilla de consentimiento.
- Validar si se necesita consentimiento separado para menores de edad o personas con capacidad restringida.
- **No afirmar cumplimiento normativo sin validación especializada.**

---

## 9. Criterios de aceptación (resumen)

- Las plantillas son configurables por negocio (multi-tenant).
- Modificar una plantilla no altera consentimientos ya firmados.
- Cada consentimiento firmado conserva copia inmutable del contenido y versión.
- Firma posible desde móvil, tablet y computador.
- Firma de representante o acudiente soportada.
- El backend valida que consentimientos obligatorios estén firmados antes de completar el encuentro.
- Consentimientos rechazados bloquean procedimientos obligatorios.
- Documentos no expuestos en rutas públicas sin autorización.
- Auditoría de acceso y modificación de consentimientos.
- Diferenciación clara: firma manuscrita capturada ≠ firma digital certificada.

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no ejecuta migraciones, no crea tablas, no hace commits ni push.
