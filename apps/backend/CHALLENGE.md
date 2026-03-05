# Mini OMS Challenge — Orders + Inventory + Notifications (Backend)

Este repositorio contiene un challenge de desarrollo backend para construir un mini **Order Management System (OMS)**, con foco en:

- **Diseño y escalabilidad básica** (sin sobre-ingeniería).
- **Calidad de código y testing**.
- **Ownership de entregables**.
- **Comunicación técnica**.

⏱️ **Tiempo sugerido:** hasta 4 semanas (interrumpible si surge trabajo productivo).  
🗓️ **Demos:** en vivo, 1 vez por semana, reunión corta (10–20 min).

---

## 🎯 Objetivo del sistema

Construir un backend que permita:

1) Administrar un catálogo simple de productos.  
2) Gestionar inventario y reservas.  
3) Crear órdenes que intenten reservar stock.  
4) Generar notificaciones ante cambios de estado.  
5) Emitir eventos en tiempo real cuando cambia el estado de una orden (**opcional, recomendado**).

El sistema puede iniciarse como un **monolito modular** (recomendado) y debe dejar una base sólida para evolucionar a microservicios.

---

## 🧰 Stack (flexible, con justificación)

Elegí **una opción por categoría** y documentá el “por qué” (en un ADR corto o en este README).

### Framework (una opción)
- ✅ **Express + TypeScript**
- ✅ **NestJS + TypeScript**

### Base de datos (una opción)
- ✅ **PostgreSQL**
- ✅ **MongoDB**

📌 **Requisito:** justificá la elección según modelado, consistencia, queries esperadas y mantenibilidad.

### Autenticación
- ✅ Preferido: **OAuth2/OIDC** (si se puede implementar sin fricción significativa).
- ✅ Alternativa aceptada: **JWT tradicional** (login + access token).

📌 Si usás JWT: explicá decisiones sobre expiración de tokens, refresh (si aplica) y cómo protegés endpoints.

### Testing
- ✅ **Jest** (obligatorio).

### Extras (opcionales, con plus)
- WebSockets (Socket.IO o `ws`) para eventos de órdenes.
- Caché in-memory (por ejemplo `node-cache`) para lecturas frecuentes.
- Job queue in-memory (obligatoria en versión inicial) y propuesta de migración futura.

---

## 📌 Reglas funcionales del dominio (mínimas)

### Productos
- Un producto debe tener al menos: `id`, `sku`, `name`, `price`.
- El `sku` debe ser **único**.

### Inventario
- El inventario se maneja por producto: `productId` + `availableQuantity`.
- Debe existir una operación para **ajustar stock** (alta/baja) para simular reposición o correcciones.

### Órdenes
- Una orden debe tener: `id`, `userId`, `items[]`, `status`, timestamps.
- Un item debe incluir: `productId`, `quantity` (y opcionalmente `unitPrice`, etc.).
- **Regla principal:** al crear una orden, el sistema intenta reservar stock:
  - Si hay stock suficiente para todos los items → `CONFIRMED` y se descuenta el stock.
  - Si falta stock en algún item → `REJECTED` y **no** se descuenta stock.

📌 Importante: definí qué pasa ante concurrencia o doble creación. No hace falta resolverlo perfecto, pero sí **pensarlo** y documentarlo.

### Notificaciones
- Ante `order.created` y `order.status_changed` se genera una notificación.
- Versión inicial: **queue in-memory** + worker local.
- Debe quedar claro el diseño para migrar a una cola real (ver sección “Evolución futura”).

---

## 🔁 Estado y flujo recomendado

Estados mínimos de `Order.status` (podés proponer otros si lo justificás):
- `PENDING` (si decidís crear primero y confirmar luego)
- `CONFIRMED`
- `REJECTED`

Flujos aceptados:
- **Opción A (simple):** `create order` → `CONFIRMED/REJECTED` directamente.
- **Opción B (más real):** `PENDING` → proceso de reserva → `CONFIRMED/REJECTED`.

Elegí uno y documentá tradeoffs.

---

## 📦 Entregables esperados (mínimos)

1) **README actualizado** (setup, cómo correr, cómo testear, decisiones relevantes).
2) **OpenAPI** (Swagger) de la API mínima.
3) **Tests con Jest** (unitarios + al menos 2–3 integraciones clave).
4) Estructura de proyecto clara (capas, módulos o bounded contexts).
5) Demo semanal en vivo (ver sección “Demos”).

✅ **Ideal (pero no obligatorio):**
- 2–4 ADRs cortos (decisiones: DB, auth, boundaries, flujo de orden, etc.).

---

## 🧾 ADRs (Architecture Decision Records)

Un **ADR (Architecture Decision Record)** es una nota breve que registra una **decisión técnica importante**, el **contexto** en el que se tomó y los **motivos** (tradeoffs) detrás de esa decisión.

La idea no es escribir documentación extensa, sino dejar un rastro claro para que, en el futuro, cualquiera pueda entender:
- Qué se decidió
- Qué alternativas se evaluaron
- Por qué se eligió una opción
- Qué consecuencias trae

### 📌 Cuándo escribir un ADR en este challenge
Escribí un ADR cuando tomes decisiones como:

- Express vs NestJS  
- PostgreSQL vs MongoDB  
- OAuth2/OIDC vs JWT  
- Flujo de órdenes (confirmación directa vs `PENDING` + procesamiento)  
- Estrategia de reserva de stock y manejo de concurrencia (aunque sea una aproximación)  
- Diseño de la queue in-memory y plan de migración a una cola real  

🎯 **Objetivo sugerido:** 2 a 4 ADRs cortos.

## 📁 Dónde guardarlos y cómo nombrarlos

Creá una carpeta:

- `docs/adr/`

Y archivos con un número incremental:

- `0001-framework.md`
- `0002-database.md`
- `0003-auth.md`
- `0004-order-flow.md`

## 🧩 Plantilla simple de ADR (copiar/pegar)

```md
# ADR 000X — <Título corto>

## Status
Proposed | Accepted | Deprecated

## Context
(2–6 bullets)
- Qué problema estamos resolviendo
- Qué restricciones tenemos (tiempo, infra, equipo, etc.)
- Qué requisitos importan

## Decision
(1–3 bullets)
- Qué se decidió exactamente
- Qué parte del sistema afecta

## Alternatives considered
- Opción A: pros / cons
- Opción B: pros / cons
- (opcional) Opción C

## Consequences
(2–6 bullets)
- Qué ganamos con esta decisión
- Qué perdemos / riesgos
- Qué deuda técnica deja (si aplica)
- Qué haríamos distinto si el sistema creciera

## References (opcional)
- links, docs, etc.
```

## ✅ Ejemplo corto de ADR completo (para guiarte)

### ADR 0002 — Elegir PostgreSQL como base de datos principal

#### Status
Accepted

#### Context
- Necesitamos modelar órdenes, items e inventario con integridad consistente.
- Queremos queries simples (órdenes por usuario, por estado, etc.).
- El challenge tiene un timebox de 1 mes, y queremos minimizar complejidad accidental.

#### Decision
- Usar PostgreSQL como base principal del sistema.
- Modelar `orders`, `order_items` e `inventory` con relaciones explícitas.

#### Alternatives considered
- MongoDB:
  - Pros: flexibilidad de esquema, rapidez inicial.
  - Cons: integridad relacional y queries del dominio menos naturales para este caso.

#### Consequences
- Ganamos consistencia y facilidad para consultas típicas del negocio.
- Perdemos flexibilidad de esquema, pero es aceptable para este dominio.
- Si en el futuro agregamos un log de eventos/auditoría, se podría evaluar MongoDB como complemento.

---

## 🧭 Propuesta inicial de API (mínima indispensable)

> Esta lista es intencionalmente **incompleta**: si detectás endpoints faltantes, agregalos y justificá la necesidad.

### Auth
- `POST /auth/login` (si JWT)
- `GET /auth/me`

### Products
- `POST /products`
- `GET /products`
- `GET /products/:id`

### Inventory
- `GET /inventory/:productId`
- `POST /inventory/adjust` (ejemplo de body: `{ productId, delta }`)

### Orders
- `POST /orders`
- `GET /orders/:id`
- `GET /orders` (por usuario o global, según tu diseño)

### Notifications
- `GET /notifications` (del usuario)
- (opcional) `POST /notifications/mark-read`

### Realtime (opcional, recomendado)
- WebSocket event: `order.status_changed` (por `userId` o por `orderId`)

---

## 🧱 Requisitos de diseño y calidad

### Estructura y clean code
Separación clara de responsabilidades entre:
- controllers / routes
- use-cases / services
- repositories / data access
- domain (entities, value objects, etc., si aplica)

Aplicá principios SOLID cuando tenga sentido, evitando sobrecomplicar.

### Manejo de errores
- Respuestas consistentes:
  - códigos HTTP correctos
  - payload de error estandarizado (`code`, `message`, `details`)
- Validación de inputs (zod/joi/class-validator o similar).

### Logging
Logs básicos para acciones principales (crear orden, ajustar stock, fallos de validación, etc.).

---

## ✅ Testing (mínimo requerido)

### Unit tests (mínimo)
- Reserva de stock exitosa (stock suficiente → orden confirmada).
- Reserva rechazada (stock insuficiente → orden rechazada, stock sin cambios).

### Integration tests (mínimo)
- `POST /orders` con stock suficiente → `201`, status confirmado, stock decrementado.
- `POST /orders` con stock insuficiente → `409` o `422` (justificar), status rechazado, stock sin cambios.
- Endpoint protegido requiere auth → `401` si falta token.

📌 Si no querés levantar DB real en tests, podés usar un enfoque con DB embebida/in-memory o testcontainers. Elegí y justificá. Lo importante es probar el flujo end-to-end.

---

## 🎥 Demos semanales (en vivo)

En cada demo (10–20 min), cubrir:

1) Qué se construyó desde la demo anterior.  
2) Decisiones y tradeoffs relevantes.  
3) Riesgos, problemas o bloqueos.  
4) Qué sigue para la próxima semana.

Se valora claridad y transparencia: si algo quedó fuera del alcance, explicar por qué.

---

## 🗺️ Milestones sugeridos (interrumpibles)

### Semana 1
- Setup del proyecto + estructura base
- DB elegida y configurada
- Auth mínimo
- OpenAPI inicial

### Semana 2
- Productos + Inventario
- Flujo principal de crear orden
- Primer set de tests

### Semana 3
- Notificaciones con queue in-memory + worker
- Mejoras de validación, errores y coverage
- (Opcional) WebSockets para status updates

### Semana 4
- Hardening: refactor, documentación, edge cases
- Preparación para evolución a microservicios

---

## 🚀 Evolución futura (no implementarla completa; dejar propuesta)

Documentar (README o ADR) al menos:

- Cómo reemplazar la queue in-memory por una cola real:
  - RabbitMQ o Redis/BullMQ, por ejemplo.
- Cómo separar el monolito en microservicios:
  - `orders-service` (DB propia)
  - `inventory-service` (DB propia)
  - `notifications-service` (worker)
- Qué eventos se publicarían:
  - `OrderCreated`, `OrderConfirmed`, `OrderRejected`, `StockAdjusted`, etc.
- Consideraciones de consistencia eventual e idempotencia.

No hace falta implementarlo, pero sí demostrar que fue analizado y hay un camino razonable.

---

## ✅ Criterios de aceptación (Definition of Done)

Para considerar el challenge completado:

- El `README` explica setup, ejecución y testing.
- El `openapi` describe la API mínima y está actualizado.
- `npm test` (o equivalente) pasa limpio.
- Flujo principal funciona:
  - crear producto → ajustar stock → crear orden → confirmar/rechazar según stock
- Auth protege endpoints sensibles.
- Notificaciones se generan y se pueden consultar.
- Demo final mostrando el flujo, y respuesta a preguntas de diseño.

---

## 📊 Criterios de evaluación

Se evaluará principalmente:

### 1) Ownership (alta prioridad)
- Cumplimiento de milestones y capacidad de avanzar sin bloqueo constante.
- Entregables claros (README, OpenAPI, tests).
- Proyecto corrible y demostrable en cualquier momento.

### 2) Calidad de código y atención al detalle
- Diseño limpio, módulos claros, bajo acoplamiento.
- Validación y manejo consistente de errores.
- Tests representativos del flujo core y casos clave.

### 3) Comunicación técnica
- Explicación clara de decisiones y tradeoffs (aunque sea breve).
- ADRs (si aplica) y documentación mínima útil.
- Demos ordenadas y concretas.

### 4) Diseño / Evolución futura (prioridad media)
- Boundaries razonables.
- Ruta clara para evolucionar a microservicios.

---

## 📝 Notas finales

- Este challenge no busca “features infinitas”. Busca una base sólida, testeada y explicable.
- Preguntar está bien. Se valora que primero propongas una solución con criterio y luego iteres.
- Si necesitás agregar endpoints o ajustar el dominio para consistencia, hacelo y documentalo.
