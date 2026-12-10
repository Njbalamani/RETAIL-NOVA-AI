# RetailNova AI Progress Checklist (resume-safe)

## Verified
- [x] Project scaffold exists at `D:\RetailNova-AI` (backend/ai-service/frontend/database/linux/infrastructure/docs/tests/scripts).
- [x] Backend build/tests pass (`mvn test`, `mvn -DskipTests clean package`).
- [x] AI tests pass (`pytest`, 4 passed).
- [x] Frontend build passes (`npm run build`).
- [x] Packaged-jar auth blocker fixed/verified on local profile: login 200 JWT, /me 200, no-token/bad-token 401.
- [x] Core packaged API smoke pass (isolated ports): stores/products/inventory/customers/orders/get-order/dashboard/suppliers/notifications.
- [x] Backend->AI proxy pass (packaged backend -> local AI): forecast + pricing return real responses.

## Fixes applied this pass
- [x] Added `UserDetailsService` (DB-backed) in `SecurityConfig`; removed reliance on generated default user.
- [x] Added JSON 401 auth entry point for protected endpoints.
- [x] Fixed lazy-loading 500 on GET order/dashboard (`@Transactional(readOnly=true)`).
- [x] Fixed AI proxy request handling (`RestClient.Builder` + JSON + 502 error mapping).
- [x] Updated/added tests: `ApiSmokeTest` expects 401 unauthenticated, `IntegrationFlowTest` passes.

## Blocked / not verified
- [ ] Docker runtime (daemon unavailable) / Postgres+Redis containers.
- [ ] Playwright/browser E2E click-through.
- [ ] Linux script execution on Ubuntu target.

## Not implemented (master prompt scope remaining)
- [ ] Full enterprise modules: POS, procurement receiving/PO workflow, warehouses/transfers, CRM/loyalty, promotions/coupons, workforce/shifts, returns/refunds/fraud workflows, financial reporting depth.
- [ ] Full RBAC/multi-tenant store/org isolation enforcement + tests.
- [ ] Real-time (WebSocket) updates, exports (CSV/PDF) across modules, audit UI.
- [ ] Security hardening beyond baseline (rate limiting, refresh tokens, upload hardening, secrets rotation, etc.).
- [ ] Performance measurement/tuning evidence.

## Next recommended step
- Start Docker Desktop/daemon and run `docker compose up -d --build`; verify Postgres/Redis + health + migrations + frontend-backend-ai connectivity; then add Playwright E2E for login->store->product->inventory->order->dashboard.
## Update (2026-12-11 quick verify)
- [x] Re-verified packaged jar + AI on isolated ports (18082/18012): login/me/401 guards, store/product/inventory/customer/order+get-order, dashboard, supplier, notifications, backend->AI forecast+pricing all PASS.
- [x] Re-ran backend `mvn test` (PASS) and AI `pytest -q` (4 passed).
- [ ] Docker RetailNova stack runtime still not verified in this pass.
- [ ] Playwright/browser E2E still not run.
- [ ] Full master-prompt scope still incomplete.
