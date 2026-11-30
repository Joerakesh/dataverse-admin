# DATAVERSE Ops

Separate, mobile-first admin console for DATAVERSE 2K26. It reuses the existing Dataverse backend, admin accounts, registrations and database.

## Included

- Admin login through the existing `POST /api/auth/admin/login` endpoint.
- Session check and logout through existing authentication endpoints.
- Same-origin server-side API proxy that forwards the existing HttpOnly session cookie and upstream Set-Cookie headers.
- Overview dashboard with registration summary metrics and a searchable registration preview.
- Dedicated participant directory (deduplicated by participant identity) with search and CSV export.
- Dedicated registrations page with status filtering, pagination and source labels.
- Admin-only manual registration and on-spot walk-in registration desk, including team-size validation and registration source tracking.
- Event settings page to open or close registration using the existing `events:manage` API permission.
- Registration detail view with team members and contact information.
- CSV export of the currently loaded registration page.
- Responsive mobile navigation and dark event-operations UI.
- OpenAPI 3.1 starter contract in `openapi.yaml`.

## Local setup

Requires Node.js 20.9+.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Set `DATAVERSE_API_URL` in `.env.local` to the origin of the existing Dataverse website (for example, `https://dataverse.example.com`), without a trailing slash or `/api` suffix. Open http://localhost:3000.

## Vercel deployment

Create a separate Vercel project from this repository and configure `DATAVERSE_API_URL` as a server-side environment variable for Preview and Production. It must point to the existing Dataverse website origin. Redeploy after setting the variable. Keep both services on HTTPS.

## Existing backend routes consumed

- `POST /api/auth/admin/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/admin/registrations?page=1&limit=25&search=&status=confirmed`

The existing registrations endpoint enforces `registrations:view` or superadmin permissions. Authorization remains on the backend; frontend visibility is not treated as a security boundary.

## QR check-in: next backend milestone

The existing Dataverse API documentation does not define an attendance/check-in record or endpoint. This first frontend therefore does not pretend a registration is checked in and does not mutate registration status to simulate attendance.

Implement a dedicated backend attendance model and atomic endpoint before enabling scanning. It should bind a participant to a specific event, record the staff account and timestamp, prevent duplicate scans under concurrency, and return the existing record for idempotent repeated requests. Then add a camera-based QR scanner and offline-safe retry queue to this app.

## Security

- Do not put database credentials, API secrets or admin passwords in this repository.
- The upstream API origin is read only on the server.
- Session cookies are not read or stored by frontend JavaScript.
- Create least-privilege staff accounts before distributing the app to event volunteers.
