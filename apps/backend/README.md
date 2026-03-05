# Mini OMS Backend Challenge - Week 2

Backend NestJS con estructura modular, configuracion, validacion, manejo de errores y Swagger.
Incluye DB (PostgreSQL) para desarrollo local, auth JWT, productos, inventario y flujo principal de ordenes.

## Requisitos
- Node.js 20+
- Docker (opcional, recomendado para PostgreSQL)

## Setup
```bash
npm install
```

### Variables de entorno
Copiar `.env.example` a `.env` y ajustar si hace falta.

Variables principales:
- `PORT`
- `POSTGRES_HOST`
- `POSTGRES_PORT`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `AUTH_USERNAME`
- `AUTH_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`

## Levantar DB (PostgreSQL)
```bash
docker compose up -d
```

## Correr la app
```bash
npm run start:dev
```

App:
- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/api/docs`

## Tests
```bash
npm test
npm run test:e2e
```
Nota: los e2e requieren PostgreSQL corriendo y generan usuarios/productos/inventario de prueba.

## Endpoints
Auth
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`

Users
- `POST /api/v1/users`

Products
- `POST /api/v1/products`
- `GET /api/v1/products`
- `GET /api/v1/products/:id`
- `PATCH /api/v1/products/:id`
- `DELETE /api/v1/products/:id`

Inventory
- `GET /api/v1/products/:id/inventory`
- `PUT /api/v1/products/:id/inventory`
- `PATCH /api/v1/products/:id/inventory`
- `DELETE /api/v1/products/:id/inventory`
- `POST /api/v1/products/:id/inventory/adjust`

Orders
- `POST /api/v1/orders`
- `POST /api/v1/orders/:id/reserve`
- `POST /api/v1/orders/:id/cancel`
- `POST /api/v1/orders/:id/expire`

Health
- `GET /api/v1/health`

Nota: todos los endpoints excepto `health`, `auth/login` y `users` requieren JWT.

## Flujo principal de ordenes
- `POST /orders` crea la orden en `PENDING`.
- `POST /orders/:id/reserve` intenta reservar stock.
- Si el stock alcanza: estado `RESERVED` y se descuenta inventario.
- Si falta stock: se responde `409` y la orden queda `PENDING`.
- `POST /orders/:id/cancel` o `POST /orders/:id/expire` liberan stock si estaba reservado.
- Las reservas tienen `reservedUntil` y se consideran expiradas cuando vence el hold.
- `POST /orders` y `POST /orders/:id/reserve` soportan `Idempotency-Key` para retries seguros.

## Idempotency-Key (retries seguros)
- El cliente debe generar la key (UUID recomendado) y enviarla en el header `Idempotency-Key`.
- Si se reintenta con la misma key y mismo payload, se devuelve la misma respuesta.
- Si se usa la misma key con payload distinto, responde `409 Conflict`.
- Si la key sigue en procesamiento, responde `409 Conflict`.

Ejemplo:
```bash
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Authorization: Bearer <jwt>" \
  -H "Idempotency-Key: 9e1c1c4a-4a6c-4a5f-9d4b-1c2f8b3a7a1d" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":"<id>","quantity":2}]}'
```

## Modelo de inventario (reservas)
- `stockAvailable`: disponible para vender.
- `stockReserved`: reservado para ordenes en hold.

## Testing (e2e)
Incluye cobertura end-to-end para:
- Auth, users, products, inventory y orders.
- Casos de stock suficiente/insuficiente en ordenes.

## Decisiones
- DB: PostgreSQL con TypeORM.
- Auth: JWT tradicional para cumplir con el alcance del challenge sin complejidad extra.
