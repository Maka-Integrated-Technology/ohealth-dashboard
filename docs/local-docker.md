# Local Docker stack

The local stack runs the three sibling applications together with their local
dependencies:

| Service              | URL                        |
| -------------------- | -------------------------- |
| Dashboard            | http://localhost:5100      |
| Marketing website    | http://localhost:3004      |
| API and Swagger docs | http://localhost:4005/docs |
| Mailpit inbox        | http://localhost:8025      |

The root Compose file at `~/ohealth/docker-compose.local.yml` expects the
repositories to remain siblings:

```text
~/ohealth/Ohealth-be
~/ohealth/ohealth-dashboard
~/ohealth/ohealth-web-clean
```

From `~/ohealth`, start everything with:

```bash
docker compose -f docker-compose.local.yml up --build
```

The local API uses PostgreSQL and Mailpit. Signup and verification messages are
real backend messages delivered to Mailpit, so open its inbox at port 8025 to
copy the OTP. No Resend key is required locally.

Stop the stack with `Ctrl+C`, or run `docker compose -f docker-compose.local.yml down`.
The database volume is retained. Add `-v` to the `down` command only when you
intentionally want to delete the local database.
