# Deployment

## Docker (artifacts present)
```bash
cd Retail-Nova-AI
docker compose config
docker compose up -d --build
```
Services (compose): postgres, redis, ai-service, backend, frontend.

## Notes / Verification status
- `docker compose config` was previously validated.
- Full RetailNova container runtime was **not** re-verified in this pass because Docker daemon was running unrelated containers/ports; no unrelated projects were stopped.
- For production use PostgreSQL/Redis settings from env; do not use H2 local profile.

## Linux
`linux/` contains nginx/systemd/backup scripts (not executed in this session).
