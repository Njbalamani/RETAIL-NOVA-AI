# Architecture

```mermaid
flowchart LR
  User[Retail User/Admin] --> FE[React + TypeScript SPA]
  FE -->|REST + JWT| BE[Spring Boot API]
  BE --> SEC[JWT Filter / SecurityConfig]
  BE --> DB[(PostgreSQL / H2 local)]
  BE -->|/forecast /pricing /recommend| AI[FastAPI AI Service]
  AI --> MODEL[Demand model artifact]
  BE --> LOG[Actuator/Logs]
```

## Components (actual)
- Frontend: Vite React pages + Axios client.
- Backend: Controllers/services/repos, JWT auth, validation, global exception handler.
- AI: FastAPI endpoints with sklearn/pandas model logic.
- Data: JPA entities + Flyway migrations.
