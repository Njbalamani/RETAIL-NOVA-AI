# Security Policy

## Reporting
Report vulnerabilities privately to the maintainer (do not open public issues for sensitive reports).

## Project Security Notes
- JWT auth + BCrypt password hashing.
- Stateless API; protected endpoints require Bearer token.
- Do not commit secrets/keys. Use environment variables.
- Payment processing is not implemented; no real transactions should be configured without proper review.
