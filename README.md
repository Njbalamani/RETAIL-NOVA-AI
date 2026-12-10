# RETAIL-NOVA-AI

AI-powered retail intelligence and management platform (Spring Boot + FastAPI + React/TypeScript).

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688)
![React](https://img.shields.io/badge/React-TypeScript-3178C6)

## Overview
Retail-Nova-AI is a full-stack retail operations project that combines a secured REST backend, an AI microservice for demand forecasting/pricing recommendations, and a React dashboard UI. The repository is structured for portfolio/review with the full application inside `Retail-Nova-AI/`.

## Problem & Objective
- **Problem:** Retail teams need a single workflow for store/product/inventory/order visibility plus data-driven demand/pricing signals.
- **Objective:** Provide a working vertical slice: authenticated operations CRUD + dashboard metrics + AI forecast/pricing endpoints, with verifiable tests.

## Core Features (implemented)
- JWT authentication (register/login/me), BCrypt passwords, protected APIs (401 on missing/invalid token).
- Store, product, inventory, customer, order management APIs; order totals and stock adjustment on order create.
- Dashboard summary (revenue/orders/customers/products/inventory/alerts) computed from DB records.
- Suppliers and notifications APIs (including unread count / mark-read).
- AI service (FastAPI): `/health`, `/forecast` (lag/rolling LinearRegression + holdout MAE/RMSE/MAPE), `/pricing`, `/recommend`.
- Backend→AI proxy endpoints (`/api/v1/ai/*`) with JSON forwarding and error mapping.
- React/Vite frontend: landing/login/dashboard/stores/products/inventory/orders/customers/forecast/settings/suppliers/notifications pages.

## Technology Stack
| Layer | Tech |
|---|---|
| Frontend | React, TypeScript, Vite, Axios |
| Backend | Java 21, Spring Boot 3.3, Spring Security (JWT), JPA/Hibernate, Flyway |
| AI | Python, FastAPI, pandas, scikit-learn, joblib |
| Data | PostgreSQL (prod config) / H2 local profile; Redis configured |
| DevOps | Dockerfiles, docker-compose, Linux/Nginx/systemd scripts |

## High-Level Architecture
```mermaid
flowchart LR
  U[User Browser] --> FE[React Frontend]
  FE -->|JWT REST| BE[Spring Boot API]
  BE --> DB[(PostgreSQL/H2)]
  BE -->|/forecast /pricing| AI[FastAPI AI Service]
  AI --> M[(Model artifact)]
```

## Screenshots
Actual UI is a React/Vite SPA (no committed screenshots). Run locally to view:
```bash
cd Retail-Nova-AI/frontend && npm install && npm run dev
```

## Quick Start (local, verified path)
```bash
# AI
cd Retail-Nova-AI/ai-service && pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
# Backend (new terminal)
cd Retail-Nova-AI/backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
# Frontend (new terminal)
cd Retail-Nova-AI/frontend && npm install && npm run dev
```
Default seeded login (local): `admin@retailnova.ai` / `Admin@123`.

## Documentation
- [Technical README](./Retail-Nova-AI/README.md)
- [Architecture](./Retail-Nova-AI/docs/ARCHITECTURE.md)
- [API](./Retail-Nova-AI/docs/API_DOCUMENTATION.md)
- [Installation](./Retail-Nova-AI/docs/INSTALLATION.md)
- [Deployment](./Retail-Nova-AI/docs/DEPLOYMENT.md)
- [Verification](./Retail-Nova-AI/docs/INTEGRATION_VERIFICATION.md)

## Author
**N J Bala Manikantan** (GitHub: [Njbalamani](https://github.com/Njbalamani))

## License
MIT — see [LICENSE](./LICENSE). Copyright (c) 2026 N J Bala Manikantan.
