# MedSync backend

FastAPI, PostgreSQL, SQLAlchemy, Alembic, Argon2 password hashing and JWT sessions.
Existing models/schemas/auth service are retained; feature routes live in `app/api/routes`.

## Local setup

From `E:\MedSync\backend`, using Python 3.11 or newer:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Put the generated secret in `.env` as `MEDSYNC_SECRET_KEY`. Set `MEDSYNC_DATABASE_URL`
to your PostgreSQL database. Never commit `.env`. The example secret is deliberately rejected.
From the repository root, start the development database with `docker compose up -d postgres`.
Then, from the backend directory:

```powershell
python -m alembic upgrade head
python -m app.utils.create_admin
python -m uvicorn app.main:app --reload
```

Swagger: http://localhost:8000/docs. API prefix: `/api/v1`.
`/health` checks the process; `/ready` checks the database and returns 503 when unavailable.
The existing users migration is preserved; `0002_domain_tables` adds feature tables.
Do not generate a duplicate initial domain migration. The app does not create tables at startup.

## Authentication and roles

- Register at `/auth/register` with `name`, `email`, `password` (12–128 characters), optional
  `phone`, and role `patient`, `caregiver`, or `seller`. Public admin signup is forbidden.
- Sellers start inactive. A CLI-created admin approves them at `/admin/sellers/{id}/approve`.
- Login at `/auth/login`; use `Authorization: Bearer <access_token>` on protected requests.
- Access tokens expire after 15 minutes by default. `/auth/refresh` rotates refresh tokens;
  reuse of an old token revokes that session. `/auth/logout` revokes the session.
- Health records are owner-scoped. Seller routes enforce role and ownership. Care Circle
  requires invitation acceptance and separate permissions granted by the patient.

## Implemented API groups

- Medications, taken/skipped/snoozed dose logs and date-range history.
- Vaccination records, meals and weekly nutrition totals.
- Journal entries and stored notifications (no automatic reminder scheduler yet).
- Product catalogue, inventory, cash-on-delivery checkout, server-side Decimal totals,
  stock locking, per-seller orders and stock restoration on cancellation.
- Order transitions: Pending → Packing → Out for delivery → Delivered;
  cancellation is allowed from Pending or Packing only.
- Community posts, likes, comments, owner deletion and admin hide action.
- Care Circle invitations, acceptance, permissions and revocation.
- Health Passport and revocable 24-hour public shares. Only token hashes are stored.
  Anyone holding an unexpired link can view the passport; treat links as secrets and
  redact public token URLs from production proxy/access logs.

Prescription-required products are rejected at checkout until verified prescription review
is implemented. Dose history reports **taken among recorded doses**, not schedule-based adherence.

## Frontend integration

Frontend files are unchanged and still use mock/localStorage services. Setting an API URL alone
does not connect them. Replace mock calls and map snake_case API fields (`full_name`,
`reminder_time`, `meal_type`, `prescription_required`) to frontend contracts.
Keep cart state client-side; submit IDs and quantities to `/orders`, never client totals.
Passport printing/download remains a frontend browser operation.

## Checks

```powershell
python -m pytest -q
python -m ruff check app tests alembic
python -m alembic upgrade head --sql
```

Tests use test-only environment values and do not connect to the development database.
They cover security, role guards, validation, unauthenticated endpoints and OpenAPI registration.
PostgreSQL integration/concurrency tests remain necessary.

## Still pending

Frontend wiring; hospital search/saved hospitals; food search; scheduled reminders/escalation;
AI summaries; prescription uploads/reviews; real payments; moderation report queues;
unified timeline and schedule-based adherence; email verification/password reset; rate limiting;
production secrets, HTTPS, backups and PostgreSQL integration tests. This is a development API,
not a production-ready clinical system. Requirements remain unpinned as requested; create a
reviewed lockfile before deployment for reproducible builds.
