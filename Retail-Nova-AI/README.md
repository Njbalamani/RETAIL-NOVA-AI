# Retail-Nova-AI (Technical Documentation)

## 1. Project Introduction
Retail-Nova-AI is a full-stack retail management and intelligence vertical slice: Spring Boot REST API (JWT-secured) + FastAPI AI microservice (forecast/pricing) + React/TypeScript frontend. This document reflects the **actual implemented code** in this folder.

## 2. Problem Statement
Retail operators need authenticated CRUD for core entities, real-time dashboard KPIs, and simple demand/pricing decision support without manual spreadsheet workflows.

## 3. Objectives
- Secure API with JWT auth and role-aware users.
- Manage stores/products/inventory/customers/orders/suppliers.
- Provide dashboard aggregates from persisted data.
- Expose AI forecast/pricing via a backend proxy.
- Keep behavior verifiable by automated tests and smoke runs.

## 4. Proposed / Implemented Solution
A 3-tier app: React SPA -> Spring Boot `/api/v1/*` -> JPA DB (PostgreSQL/H2) and Spring Boot -> FastAPI `/forecast|/pricing|/recommend|/health`.

## 5. Features (actual)
- **Auth:** register, login, me (`/api/v1/auth/*`), BCrypt, JWT, stateless security, JSON 401 for unauthorized, DB-backed `UserDetailsService`.
- **Stores/Products/Inventory/Customers/Orders:** CRUD/list endpoints; order creation validates items/channel/status, checks stock, decrements inventory, computes totals.
- **Dashboard:** `/api/v1/dashboard/summary` (revenue/orders/low-stock/alerts/series) computed from DB.
- **Suppliers/Notifications:** supplier CRUD; notifications list/unread-count/read/read-all; low-stock notification path.
- **AI:** FastAPI forecast (LinearRegression with lag/rolling features, holdout MAE/RMSE/MAPE; synthetic-trained baseline model), pricing recommendation, recommendations, health. Backend proxy `/api/v1/ai/*`.
- **Frontend:** pages for landing/login/dashboard/stores/products/inventory/orders/customers/forecast/settings/suppliers/notifications; Axios client with JWT interceptor.

## 6. Technology Stack
| Area | Technology | Purpose |
|---|---|---|
| Backend | Java 21, Spring Boot 3.3.5, Spring Security, JPA, Validation | REST API, auth, persistence |
| DB | PostgreSQL (default config), H2 (local/test profile), Flyway | Storage/migrations |
| AI | Python, FastAPI, pandas, numpy, scikit-learn, joblib | Forecast/pricing service |
| Frontend | React 18, TypeScript, Vite, Axios | UI |
| Infra | Docker/Compose, Nginx, systemd, scripts | Packaging/deploy artifacts |

## 7. System Architecture
```mermaid
flowchart TB
  subgraph Client
    FE[React SPA]
  end
  subgraph Backend
    SEC[SecurityFilterChain + JWT]
    API[REST Controllers]
    SVC[Services/Repos]
  end
  subgraph Data
    DB[(PostgreSQL / H2 local)]
  end
  subgraph AI
    AIF[FastAPI]
    MODEL[Demand model joblib]
  end
  FE -->|Bearer JWT| SEC --> API --> SVC --> DB
  API -->|RestClient JSON| AIF --> MODEL
```

## 8. Frontend Architecture
Vite React app (`frontend/src`): `api/client.ts` (base URL + JWT), pages per domain, layout with nav, auth context/route guard. Build: `npm run build`.

## 9. Backend Architecture
Spring Boot (`com.retailnova`): `auth/`, `security/` (JwtService/JwtAuthFilter/SecurityConfig), domain packages (`store/product/inventory/customer/order/supplier/notification/dashboard`), `ai/` proxy, `config/AppConfig` (RestClient), `common/GlobalExceptionHandler`. Stateless JWT; `/api/v1/auth/**`, actuator health/info, swagger permitted; others authenticated.

## 10. Database Architecture
JPA entities + Flyway migrations (`backend/src/main/resources/db/migration/`, copy in `database/migrations/`). Local profile uses H2 (`application-local.yml`); default config targets PostgreSQL.

## 11. AI/ML Architecture
`ai-service/app/main.py`: loads/trains a small LinearRegression demand model (synthetic seasonal baseline) persisted to `models/`. Forecast endpoint validates >=7 history points, computes holdout MAE/RMSE/MAPE, returns horizon predictions with bounds. Pricing returns heuristic recommendation. **Not production-certified; metrics are computed per request on provided holdout.**

## 12-17. Domain Workflows
- **Catalog/Inventory:** create/list products & inventory records.
- **Order:** POST order -> validate store/customer/items/status/channel -> stock check/decrement -> persist order+items+total -> return order; GET order by id (read tx).
- **Dashboard:** aggregates orders/products/stores/inventory/customers into summary.
- **Suppliers/Notifications:** CRUD + unread/read endpoints.

## 18. Recommendation Engine
Simple rule/segment-based recommendations in AI service (not collaborative filtering on real user-event graph).

## 19. Analytics & Reporting
Dashboard summary endpoint; no CSV/PDF export implemented.

## 20-21. Modules / Roles
Roles enum: ADMIN/MANAGER/STAFF (seeded admin). Endpoint-level auth enforced; fine-grained RBAC/multi-tenant isolation not fully implemented.

## 22-23. Workflow & Data Flow
```mermaid
sequenceDiagram
  participant U as User
  participant FE as Frontend
  participant BE as Backend
  participant DB as DB
  participant AI as AI Service
  U->>FE: Login
  FE->>BE: POST /api/v1/auth/login
  BE->>DB: verify user/password
  BE-->>FE: JWT
  FE->>BE: POST /api/v1/orders (JWT)
  BE->>DB: validate/update stock/save order
  BE-->>FE: Order
  FE->>BE: POST /api/v1/ai/forecast (JWT)
  BE->>AI: POST /forecast
  AI-->>BE: prediction+metrics
  BE-->>FE: forecast response
```

## 24. External Integrations
No real payment gateway. AI service is an internal HTTP integration.

## 25. Database Design (summary)
Core tables/entities: users, stores, products, inventory, customers, orders/order_items, suppliers, notifications (see migrations/entities).

## 26-29. Setup / Run
Prereqs: Java 21, Maven, Node 18+, Python 3.11+. 
```bash
# backend
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
# ai
cd ai-service
pip install -r requirements.txt
python -m uvicorn app.main:app --port 8001
# frontend
cd frontend
npm install && npm run dev
```
Env: see `.env.example`. Key vars: `app.jwt.secret`, `app.ai.base-url`, DB/Redis settings.

## 30. API (summary)
- `POST /api/v1/auth/register|login`, `GET /api/v1/auth/me`
- `GET/POST/PUT/DELETE /api/v1/stores|products|inventory|customers|suppliers`
- `GET/POST /api/v1/orders`, `GET /api/v1/orders/{id}`
- `GET /api/v1/dashboard/summary`
- `GET /api/v1/notifications`, `/unread-count`, `/read`, `/read-all`
- `POST /api/v1/ai/forecast|pricing|recommendations`, `GET /api/v1/ai/health`

## 31. Testing (actual executed)
- Backend: `mvn test` — PASS (ApiSmokeTest, IntegrationFlowTest).
- AI: `python -m pytest -q` — 4 passed.
- Frontend: `npm run build` — PASS (prior verified run).
- API smoke (packaged jar, local profile, isolated ports): login/me/401 guards, CRUD/order/dashboard/suppliers/notifications, AI forecast/pricing proxy PASS.

## 32. Deployment
Dockerfiles + `docker-compose.yml` present. Config renders (`docker compose config` previously validated). Full container runtime not re-verified in this pass (Docker daemon had unrelated containers running; no disruption).

## 33-35. Security / Validation / Troubleshooting
- BCrypt passwords, JWT stateless auth, CSRF disabled for stateless API, CORS configured, validation annotations, global exception handler.
- Troubleshooting: ensure AI service running for `/api/v1/ai/*`; use `--spring.profiles.active=local` for H2; confirm ports free.

## 36. Future Enhancements
Full POS, procurement receiving, warehouse transfers, RBAC/multi-tenant isolation, promotions/loyalty, exports, WebSocket updates, hardened rate-limiting/refresh tokens, Playwright E2E, production Docker verification.

## 37. Contribution
See `CONTRIBUTING.md`.

## 38. Author
**N J Bala Manikantan** — https://github.com/Njbalamani

## 39. License
MIT — see [LICENSE](./LICENSE). Copyright (c) 2026 N J Bala Manikantan.
