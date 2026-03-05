# ADR 0001 — Elegir NestJS como framework backend

## Status
Accepted

## Context
- Necesitamos un backend modular con buenas practicas para un equipo pequeno.
- El sistema requiere autenticacion, controladores y servicios bien separados.
- Buscamos productividad y estructura sin crear demasiada infraestructura propia.
- El timebox es acotado y queremos mantener un setup predecible.

## Decision
- Usar NestJS como framework principal del backend.
- Aplicar su modulo de inyeccion de dependencias y patrones de controladores/servicios.

## Alternatives considered
- Express:
  - Pros: liviano, flexible, rapido de iniciar.
  - Cons: menos estructura por defecto; mas esfuerzo para mantener consistencia.

## Consequences
- Ganamos arquitectura clara y escalable para crecer en modulos.
- Mejor mantenibilidad y convenciones para el equipo.
- Pagamos un pequeno costo de aprendizaje y un poco mas de boilerplate.
- Si el sistema creciera mucho, NestJS facilita separar dominios y agregar features.

## References (opcional)
- https://docs.nestjs.com/
