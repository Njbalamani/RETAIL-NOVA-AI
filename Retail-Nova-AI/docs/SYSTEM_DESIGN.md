# System Design

## Layers
- **Presentation:** React SPA (`frontend/`).
- **API:** Spring Boot controllers under `/api/v1/*` (`backend/src/main/java/com/retailnova`).
- **Security:** `SecurityConfig`, `JwtAuthFilter`, `JwtService`, DB-backed `UserDetailsService`.
- **Domain:** store/product/inventory/customer/order/supplier/notification/dashboard modules.
- **Integration:** `AiController` proxies to FastAPI using `RestClient`.
- **Persistence:** Spring Data JPA + Flyway; PostgreSQL default, H2 local/test.

## Key Design Decisions
- Stateless JWT auth (no server session).
- Read-only transactions for order/dashboard reads to avoid lazy-load serialization errors.
- AI isolated as separate service; backend returns 502 with detail when AI unavailable.
