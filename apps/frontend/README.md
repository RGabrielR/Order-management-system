# Order Management System: frontend

Frontend Next.js (App Router) para Mini OMS.

## Requisitos
- Node.js 20+
- Backend corriendo en `http://localhost:3000`

## Variables de entorno
Archivo `.env`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
PORT=3001
```

## Scripts
- `npm run dev`: entorno local
- `npm run build`: build de producción
- `npm run start`: servir build
- `npm run test`: pruebas con Vitest

## Demo pública
`npm run build:demo` genera en `out/` una versión estática que no necesita backend ni base de datos.

- Las pantallas y los servicios son los mismos. Solo cambia el adaptador de Axios (`src/shared/lib/api/demo`), que responde con las mismas rutas, códigos y reglas que `apps/backend`.
- Cada visitante tiene sus propios datos en `sessionStorage`. No hay credenciales que publicar ni cuotas que un bot pueda gastar.
- La concurrencia real (Postgres, `UPDATE` condicional, outbox) está en `apps/backend`; en la demo esas reglas corren en un solo hilo.

Publicar en Cloudflare: `CLOUDFLARE_ACCOUNT_ID=... npm run deploy:demo`.

## Arquitectura
- `app/`: rutas y layouts livianos
- `src/features/*`: dominios (`auth`, `products`, `orders`, `notifications`, `dashboard`)
- `src/shared/*`: cliente API, sesión, providers, utilidades y UI común

## Seguridad de token
- El backend actual no entrega cookies `HttpOnly`; retorna JWT en body.
- Se implementa almacenamiento en memoria como principal.
- Se usa `sessionStorage` como fallback para refresco de página.
- No se usa `localStorage`.

Tradeoff: `sessionStorage` sigue siendo accesible por JS y por lo tanto menos seguro que `HttpOnly`, pero es el fallback más razonable sin soporte backend de sesión por cookie.

## Cobertura funcional implementada
- Login (`/login`) con Zod + React Hook Form.
- Vista general (`/`) con KPIs + notificaciones recientes.
- Crear producto + asignación de inventario (`/products/new`).
- Productos (`/products`) con filtros en español, edición, soft delete y ajuste de stock.
- Crear orden (`/orders/new`) con modal de confirmación e `Idempotency-Key`.
- Órdenes (`/orders`) con acciones reserve/cancel/expire.
- Notificaciones (`/notifications`) con filtros y auto-refresh.


