# API Documentation (Summary)

Base URL: `http://localhost:8080/api/v1`
Auth: `Authorization: Bearer <JWT>` for protected endpoints.

## Auth
- `POST /auth/register` `{email,fullName,password,role?}` -> token + user
- `POST /auth/login` `{email,password}` -> token + user
- `GET /auth/me` -> current user

## Core Resources
- `/stores` GET/POST/PUT/DELETE
- `/products` GET/POST/PUT/DELETE
- `/inventory` GET/POST/PUT
- `/customers` GET/POST/PUT/DELETE
- `/suppliers` GET/POST/PUT/DELETE
- `/orders` GET/POST, `/orders/{id}` GET
- `/dashboard/summary` GET
- `/notifications` GET, `/notifications/unread-count` GET, `/notifications/{id}/read` POST, `/notifications/read-all` POST

## AI Proxy
- `GET /ai/health`
- `POST /ai/forecast` `{product_name, history:[{date,units}], horizon_days}`
- `POST /ai/pricing` `{product_name,current_price,cost,avg_daily_units,stock_on_hand,competitor_price?}`
- `POST /ai/recommendations` `{customer_segment, cart_categories, top_products}`

## Errors
- 400 validation/business rule
- 401 missing/invalid token
- 403 forbidden (authorization rule)
- 502 AI upstream unavailable (proxy)
