# Data Flow

```mermaid
flowchart TD
  A[User Input] --> B[React Form]
  B -->|JSON + JWT| C[Spring Boot Controller]
  C --> D{Valid/Auth?}
  D -- no --> E[401/400 error JSON]
  D -- yes --> F[Service/Repository]
  F --> G[(DB)]
  G --> F --> H[JSON Response]
  C -->|AI request| I[FastAPI]
  I --> J[Validate + model/predict]
  J --> C --> H
  H --> B --> K[Dashboard/UI update]
```

Primary persisted records: users, stores, products, inventory, customers, orders/order_items, suppliers, notifications.
