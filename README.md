# Interview Slot Management System — Frontend (FSD-27)

## Live Links
| Item | Link |
|---|---|
| Frontend (Vercel) | https://interviewslotmanagementsystemfronte.vercel.app |
| Backend API (Render) | https://interview-slot-management-system-api-1.onrender.com |

> The backend runs on Render's free tier, so the first request after a period of inactivity can take 30–60 seconds while it wakes up.

## Project Overview
Browser frontend for the Interview Slot Management backend. Candidates browse and book interview slots;
recruiters publish slots and see every candidate booking. The UI never stores slot or booking data itself:
every screen is rendered from live backend responses, so it always reflects the database.

The critical rule (**one active interview slot per candidate**) is enforced by the backend (HTTP 409) and the UI
reflects it: booking buttons are disabled while a candidate holds an active booking, and any rejection from the
server is shown as an error message and the lists are reloaded.

## Tech Stack
Spring Boot 3.3 (Java 21) as the static host (local run) · HTML5 · CSS3 · vanilla JavaScript (ES modules, `fetch`) ·
JWT from the backend · Maven · Docker · Vercel (production hosting)

Spring Boot serves the files in `src/main/resources/static` and exposes `/config.js`, which injects the backend
URL from the `BACKEND_URL` environment variable (no URL is hard-coded in the code). On Vercel, the same
`config.js` is generated at build time from `BACKEND_URL` (see `vercel.json`).

## User Roles and Permissions (frontend views)
| View | CANDIDATE | RECRUITER |
|---|:-:|:-:|
| Login / Register | ✅ | ✅ |
| Candidate dashboard: available slots, book, active booking, cancel, history | ✅ | ❌ |
| Recruiter dashboard: create / reschedule / delete slots, all bookings (filter by status) | ❌ | ✅ |

The router sends each role to its own dashboard and redirects any other route, and the backend independently
returns `403` for the wrong role and `401` for a missing/expired token (the UI then logs the user out).

## API Endpoints

### Endpoints used by this frontend
| Method | Endpoint | Role | Used for |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create a candidate or recruiter account |
| POST | `/api/auth/login` | public | Log in and receive the JWT |
| GET | `/api/slots/available` | CANDIDATE | List available future slots |
| POST | `/api/bookings` | CANDIDATE | Book a slot `{slotId}` (409 if one is already active) |
| GET | `/api/bookings/my` | CANDIDATE | Booking history with status |
| GET | `/api/bookings/my/active` | CANDIDATE | Current active booking (404 if none) |
| DELETE | `/api/bookings/{id}` | CANDIDATE | Cancel own booking and free the slot |
| POST | `/api/slots` | RECRUITER | Create a slot `{date,startTime,endTime}` |
| GET | `/api/slots/my` | RECRUITER | List own slots |
| PUT | `/api/slots/{id}` | RECRUITER | Reschedule an unbooked slot |
| DELETE | `/api/slots/{id}` | RECRUITER | Delete an unbooked slot |
| GET | `/api/bookings?status=` | RECRUITER | All candidate bookings (status filter optional: `ACTIVE`, `CANCELLED`, `COMPLETED`) |

### All backend endpoints (complete list)
Send `Authorization: Bearer <token>` on every protected call. Dates `yyyy-MM-dd`, times `HH:mm`.

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/` and `/api/health` | public | Health check |
| GET | `/swagger-ui.html` | public | Swagger UI (interactive API docs) |
| GET | `/v3/api-docs` | public | OpenAPI JSON |
| POST | `/api/auth/register` | public | `{name,email,password,role}` → token |
| POST | `/api/auth/login` | public | `{email,password}` → token |
| GET | `/api/auth/me` | any | Current user (not used by the UI) |
| POST | `/api/slots` | RECRUITER | Create slot |
| GET | `/api/slots/my` | RECRUITER | Own slots (AVAILABLE / BOOKED) |
| PUT | `/api/slots/{id}` | RECRUITER | Reschedule an unbooked slot |
| DELETE | `/api/slots/{id}` | RECRUITER | Delete an unbooked slot |
| GET | `/api/slots/available` | CANDIDATE | Currently available, future slots |
| POST | `/api/bookings` | CANDIDATE | Book a slot (409 if already has an active one) |
| GET | `/api/bookings/my` | CANDIDATE | Booking history |
| GET | `/api/bookings/my/active` | CANDIDATE | Current active booking |
| DELETE | `/api/bookings/{id}` | CANDIDATE | Cancel own active booking |
| GET | `/api/bookings?status=` | RECRUITER | All candidate bookings |

Wrong role → `403`, missing/invalid token → `401`. Error format: `{ "timestamp", "status", "error", "message" }`.

This project owns no database. Its data comes from the backend's MongoDB collections `users`, `slots` and `bookings`
(see the backend README for the schema).

## Environment Variables
| Name | Required | Default | Purpose |
|---|:-:|---|---|
| `BACKEND_URL` | yes (production) | `http://localhost:8080` | Public URL of the backend, no trailing slash |
| `PORT` | no | `3000` | Port of the local Spring Boot server |

A sample is in `interview-slot-frontend/.env.example`.

## Run Locally
```bash
# 1. Use the deployed backend, or start your own backend first -> http://localhost:8080

# 2. Start the frontend (JDK 21 + Maven 3.9+)
cd interview-slot-frontend
export BACKEND_URL=https://interview-slot-management-system-api-1.onrender.com   # PowerShell: $env:BACKEND_URL="https://interview-slot-management-system-api-1.onrender.com"
mvn spring-boot:run
# open http://localhost:3000
```
To use a local backend instead, set `BACKEND_URL=http://localhost:8080`. The backend's CORS defaults to `*`, so no extra setup is needed locally.

### Run with Docker
```bash
cd interview-slot-frontend
docker build -t islot-frontend .
docker run -p 3000:3000 -e BACKEND_URL=https://interview-slot-management-system-api-1.onrender.com islot-frontend
```

### Quick walkthrough
1. Register a **Recruiter**, then create a slot with a future date.
2. Log out, register a **Candidate**, book the slot, then try to book another: it is blocked/rejected.
3. Cancel the booking to free the slot, and see it appear in the recruiter's bookings tab as `cancelled`.

### Demo accounts (for testing)
| Role | Email | Password |
|---|---|---|
| Recruiter | `recruiter@test.com` | `Recruiter@123` |
| Candidate | `candidate@test.com` | `Candidate@123` |

## Deployment (Vercel)
1. Deploy the backend first (Render, Docker) and set its `CORS_ALLOWED_ORIGINS` to the frontend URL:
   `https://interviewslotmanagementsystemfronte.vercel.app`
2. Import this repository in Vercel (**Framework Preset: Other**).
3. Add the environment variable `BACKEND_URL` = `https://interview-slot-management-system-api-1.onrender.com`
   (no trailing slash).
4. Deploy. `vercel.json` generates `config.js` from `BACKEND_URL` at build time and serves
   `src/main/resources/static`.
5. Open the frontend URL and test register → login → book.

After changing `BACKEND_URL` in Vercel, redeploy so the new value is built into `config.js`.

## Folder Structure
```
.
├── README.md
├── vercel.json                        Vercel build + output settings
└── interview-slot-frontend
    ├── pom.xml
    ├── Dockerfile
    ├── .env.example
    └── src/main
        ├── java/com/time/interviewslotfrontend
        │   ├── InterviewSlotFrontendApplication.java
        │   └── ConfigController.java      serves /config.js from BACKEND_URL (local run)
        └── resources
            ├── application.properties
            └── static
                ├── index.html
                ├── css/styles.css
                └── js
                    ├── api.js              fetch wrapper, JWT header, session storage
                    └── app.js              router, role-based views, event handling
```
