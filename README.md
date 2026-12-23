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
React 18 · React Router · Vite · CSS3 · `fetch` with JWT · Vercel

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
| Name | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` (or `BACKEND_URL`) | `http://localhost:8080` | Backend URL, no trailing slash. Read at build time. |

## Run Locally
Requires Node.js 18 or newer. Start the backend first, or point to the deployed one.
```bash
npm install
cp .env.example .env
npm run dev        # http://localhost:3000
npm run build      # production build in dist/
```

## Deployment (Vercel)
1. Framework preset: **Vite**. Root Directory: the repository root.
2. Set `VITE_API_BASE_URL` = `https://interview-slot-management-system-api-1.onrender.com`.
3. Redeploy. `vercel.json` also rewrites all routes to `index.html`.

## Folder Structure
```
index.html, package.json, vite.config.js, vercel.json
src/
  main.jsx, App.jsx        entry point, routes and role guards
  api.js, utils.js         backend calls, date helpers
  components.jsx           shared UI
  pages/                   AuthPage, CandidateDashboard, RecruiterDashboard
```
