# Contributing

1. Fork and create a branch.
2. Keep changes scoped; preserve existing behavior.
3. Run relevant tests/builds before PR.
4. Do not commit secrets (`.env`, keys, credentials).
5. Open a PR with clear description and verification notes.

## Development checks
- Backend: `mvn test`
- AI: `python -m pytest -q`
- Frontend: `npm run build`
