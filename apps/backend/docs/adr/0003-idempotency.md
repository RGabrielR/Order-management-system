# ADR 0003 — Idempotencia en operaciones criticas

## Status
Accepted

## Context
- Los clientes pueden reintentar requests por timeouts o cortes de red.
- Crear ordenes o reservar stock dos veces genera inconsistencias y sobreventa.
- El sistema necesita respuestas consistentes ante reintentos.
- Buscamos un enfoque simple y persistente en PostgreSQL.

## Decision
- Implementar idempotencia con header `Idempotency-Key` en:
  - `POST /orders`
  - `POST /orders/:id/reserve`
- Persistir la clave junto a `userId`, `route`, hash del payload y respuesta final.
- Si una key se usa con distinto payload, responder `409`.

## Alternatives considered
- Redis como store de idempotencia:
  - Pros: rapido y con TTL natural.
  - Cons: agrega infraestructura extra para el challenge.
- In-memory cache:
  - Pros: simple.
  - Cons: se pierde en reinicios y no es confiable en multiples instancias.

## Consequences
- Retries seguros sin duplicar ordenes ni reservas.
- Respuestas consistentes para el mismo request.
- Requiere storage adicional en PostgreSQL y limpieza futura (TTL o job).
- Si el sistema crece, puede migrarse a Redis sin cambiar contratos.

## References (opcional)
- https://stripe.com/docs/idempotency
