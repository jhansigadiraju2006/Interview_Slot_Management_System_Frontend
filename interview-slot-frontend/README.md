# Interview Slot Management System — Frontend (FSD-27)

## Project Overview
Browser frontend for the Interview Slot Management backend. Candidates browse and book interview slots;
recruiters publish slots and see every candidate booking. The UI never stores slot or booking data itself:
every screen is rendered from live backend responses, so it always reflects the database.

The critical rule (**one active interview slot per candidate**) is enforced by the backend (HTTP 409) and the UI
reflects it: booking buttons are disabled while a candidate holds an active booking, and any rejection from the
server is shown as an error message and the lists are reloaded.

## Tech Stack
Spring Boot 3.3 (Java 21) as the static host · HTML5 · CSS3 · vanilla JavaScript (ES modules, `fetch`) · JWT from the backend ·
Maven · Docker (deployment)

Spring Boot serves the files in `src/main/resources/static` and exposes `/config.js`, which injects the backend
URL from the `BACKEND_URL` environment variable (no URL is hard-coded in the code).

## User Roles and Permissions (frontend views)
| View | CANDIDATE | RECRUITER |
|---|:-:|:-:|
| Login / Register | ✅ | ✅ |
| Candidate dashboard: available slots, book, active booking, cancel, history | ✅ | ❌ |
| Recruiter dashboard: create / reschedule / delete slots, all bookings (filter by status) | ❌ | ✅ |

The router sends each role to its own dashboard and redirects any other route, and the backend independently
returns `403` for the wrong role and `401` for a missing/expired token (the UI then logs the user out).

## Backend API endpoints used
| Method | Endpoint | Used by |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | both |
| GET | `/api/slots/available` | candidate |
| POST | `/api/bookings` | candidate |
| GET | `/api/bookings/my`, `/api/bookings/my/active` | candidate |
| DELETE | `/api/bookings/{id}` | candidate |
| POST / GET | `/api/slots`, `/api/slots/my` | recruiter |
| PUT / DELETE | `/api/slots/{id}` | recruiter |
| GET | `/api/bookings?status=` | recruiter |

This project owns no database. Its data comes from the backend's MongoDB collections `users`, `slots` and `bookings`
(see the backend README for the schema).

## Environment Variables
| Name | Required | Default | Purpose |
|---|:-:|---|---|
| `BACKEND_URL` | yes (prod) | `http://localhost:8080` | Public URL of the backend, no trailing slash |
| `PORT` | no | `3000` | Port of this server |

## Run Locally
```bash
# 1. Start the backend first (see its README) -> http://localhost:8080

# 2. Start the frontend (JDK 21 + Maven 3.9+)
export BACKEND_URL=http://localhost:8080      # PowerShell: $env:BACKEND_URL="http://localhost:8080"
mvn spring-boot:run
# open http://localhost:3000
```
Local backend CORS defaults to `*`, so no extra setup is needed.

### Quick walkthrough
1. Register a **Recruiter**, then create a slot with a future date.
2. Log out, register a **Candidate**, book the slot, then try to book another: it is blocked/rejected.
3. Cancel the booking to free the slot, and see it appear in the recruiter's bookings tab as `cancelled`.

## Deployment (Render, Docker)
1. Deploy the backend and set its `CORS_ALLOWED_ORIGINS` to the frontend URL, e.g. `https://your-frontend.onrender.com`.
2. Create a **Web Service** from this repo (Language: Docker, root = this folder) and set `BACKEND_URL` to the backend URL.
3. Open the frontend URL and test register → login → book.

## Live Links
* Frontend: _add link_
* Backend: _add link_

## Folder Structure
```
src/main
├── java/com/time/interviewslotfrontend
│   ├── InterviewSlotFrontendApplication.java
│   └── ConfigController.java      serves /config.js from BACKEND_URL
└── resources
    ├── application.properties
    └── static
        ├── index.html
        ├── css/styles.css
        └── js
            ├── api.js              fetch wrapper, JWT header, session storage
            └── app.js              router, role-based views, event handling
```
