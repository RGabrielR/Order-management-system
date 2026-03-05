# ADR 0002 — Elegir PostgreSQL como base de datos principal

## Status
Accepted

## Context
- El dominio de OMS tiene entidades claramente relacionadas: users, products, inventory, orders, notifications e idempotency keys.
- Necesitamos integridad referencial, constraints unicos y actualizaciones atomicas con control optimista de version.
- Queremos consultas paginadas, filtros y ordenamiento con comportamiento consistente.
- El sistema requiere una base transaccional para evitar inconsistencias de stock y estado de ordenes.

## Decision
- Usar PostgreSQL como base de datos principal del sistema.
- Implementar persistencia con TypeORM en NestJS.
- Usar IDs UUID para todas las entidades.

## Alternatives considered
- MongoDB:
  - Pros: esquema flexible y velocidad inicial de iteracion.
  - Cons: menor integridad relacional nativa para este dominio y mayor complejidad para invariantes transaccionales.

## Consequences
- Ganamos integridad de datos y constraints fuertes (unique, relaciones logicas, control de concurrencia por version).
- Simplificamos consultas relacionales y criterios de consistencia para inventario y ordenes.
- Requiere migraciones/evolucion de esquema mas disciplinadas a futuro.

## References (opcional)
- https://www.postgresql.org/docs/
- https://typeorm.io/
