# Interview Slot Management System (FSD-27)

## 1. Project overview
A full-stack app where **recruiters** publish interview slots and **candidates** book them.
All slot and booking data lives in MongoDB; every screen is rendered from live API responses.

**Critical business rule:** a candidate can have only **one active interview slot** at a time.
It is enforced in three layers: the booking API rejects a second active booking (`409`), the slot is
claimed atomically, and a unique partial index in MongoDB blocks duplicates even under concurrent
requests. The UI also disables every *Book* button while the candidate has an active booking.

## 2. Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 5, plain CSS (no UI library) |
| Backend | Node.js ≥ 18, Express 4, Mongoose 8 |
| Database | MongoDB (local or Atlas) |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` |
| Hosting | Render (backend), any static host for the frontend (Netlify / Vercel / Render Static Site) |

## 3. User roles and permissions
| Action | CANDIDATE | RECRUITER |
|---|:---:|:---:|
| Register / log in | ✅ | ✅ |
| View available slots | ✅ | ✅ (own slots, all statuses) |
| Create / edit / delete slots | ❌ | ✅ (only while AVAILABLE) |
| Book a slot | ✅ | ❌ |
| View own booking status and history | ✅ | ❌ |
| Cancel own booking | ✅ | ❌ |
| View all candidate bookings | ❌ | ✅ (bookings on own slots) |

Role checks run on the API (`401` no/invalid token, `403` wrong role) **and** in the frontend
(`RoleGate` shows "Access denied" if a user opens the other role's page).

## 4. API endpoints
Base path `/api`. Everything except register, login and health needs `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | `{ name, email, password, role }` → `{ token, user }` |
| POST | `/auth/login` | Public | `{ email, password }` → `{ token, user }` |
| GET | `/auth/me` | Logged in | Current user |
| POST | `/slots` | RECRUITER | Create slot `{ startTime, endTime, title?, notes? }` |
| GET | `/slots` | Both | Candidate: upcoming available slots. Recruiter: own slots (`?status=AVAILABLE\|BOOKED`) |
| GET | `/slots/:id` | Both | Slot details |
| PUT | `/slots/:id` | RECRUITER | Update an AVAILABLE slot |
| DELETE | `/slots/:id` | RECRUITER | Delete an AVAILABLE slot |
| POST | `/bookings` | CANDIDATE | Book a slot `{ slotId }` (`409` if already holding an active slot) |
| GET | `/bookings/my` | CANDIDATE | Booking history with status |
| GET | `/bookings/my/active` | CANDIDATE | Current booking status |
| PATCH | `/bookings/:id/cancel` | CANDIDATE | Cancel own active booking |
| GET | `/bookings` | RECRUITER | All bookings on own slots (`?status=`) |
| GET | `/health` | Public | Service + database status |

## 5. Database schema (MongoDB collections)
**users** — `name`, `email` (unique), `password` (bcrypt hash), `role` (`CANDIDATE` \| `RECRUITER`), timestamps.

**slots** — `recruiter` → users, `title`, `notes`, `startTime`, `endTime`, `status` (`AVAILABLE` \| `BOOKED`), `bookedBy` → users \| null, timestamps.

**bookings** — `candidate` → users, `recruiter` → users, `slot` → slots, `slotEndTime`, `status` (`ACTIVE` \| `CANCELLED` \| `COMPLETED`), `cancelledAt`, timestamps.
Unique partial indexes where `status = "ACTIVE"`: `{ candidate }` (one active booking per candidate) and `{ slot }` (one active booking per slot).

## 6. Run locally
Prerequisites: Node.js ≥ 18 and a MongoDB instance (local or Atlas).

**Backend**
```bash
cd Backend_project
npm install
cp .env.example .env        # set MONGO_URI and JWT_SECRET
npm run dev                 # http://localhost:5000  (check /api/health)
```

**Frontend** (in a second terminal)
```bash
cd Frontend_project
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm run dev                 # http://localhost:5173
```
`CORS_ORIGIN` in the backend `.env` must contain the frontend origin (`http://localhost:5173` by default).

**Production build of the frontend:** `npm run build` → static files in `Frontend_project/dist`.
Set `VITE_API_URL` to the deployed backend URL *before* building.

### Environment variables
| Where | Variable | Meaning |
|---|---|---|
| Backend | `PORT`, `NODE_ENV` | Server port / mode |
| Backend | `MONGO_URI` | MongoDB connection string (required) |
| Backend | `JWT_SECRET`, `JWT_EXPIRES_IN` | Token signing secret (required) / lifetime |
| Backend | `CORS_ORIGIN` | Comma-separated allowed frontend origins, or `*` |
| Frontend | `VITE_API_URL` | Backend base URL, no trailing slash and no `/api` |

## 7. Live links
- Backend: https://approval-workflow-api-0u1i.onrender.com (health: `/api/health`)
- Frontend: **add your deployed frontend URL here**

## 8. Folder structure
```
Backend_project/    Express + MongoDB API
Frontend_project/   React + Vite client
  src/api/          fetch wrapper for every endpoint
  src/context/      auth (JWT session) and toast notifications
  src/pages/        Login, Register, CandidateDashboard, RecruiterDashboard
  src/components/   Header, RoleGate, SlotForm, Badge, Loading
```
