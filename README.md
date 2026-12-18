# Interview Slot Management System – Frontend

React frontend for the Interview Slot Management System. Recruiters publish interview slots, candidates book one slot at a time, and everyone sees the same live schedule.

## Live Links

| Part | URL |
|---|---|
| **Frontend (Vercel)** | https://interview-slot-management-system-fr-lac.vercel.app |
| **Backend API (Render)** | https://interview-slot-backend.onrender.com |
| **API health check** | https://interview-slot-backend.onrender.com/api/health |
| **Frontend repo** | https://github.com/jhansigadiraju2006/Interview_Slot_Management_System_Frontend |

> **Note:** The backend runs on Render's free tier and sleeps when idle. The first request after a quiet period can take up to ~50 seconds. Open the health-check link once to wake it up, then use the app.

## Test Accounts

| Role | Email | Password |
|---|---|---|
| Recruiter | rita.recruiter@example.com | Recruit@123 |
| Candidate | arjun.candidate@example.com | Candidate@123 |

You can also create new accounts from the **Register** page.

## Features

- Register and log in as a **Recruiter** or a **Candidate** (JWT authentication)
- **Recruiter:** create, edit and delete interview slots, and view bookings made on their slots
- **Candidate:** browse upcoming available slots, book one, and cancel it
- **One active booking per candidate:** a second booking is blocked until the first is cancelled or completed
- Booked slots disappear from other candidates' lists; cancelling makes the slot available again
- Role-based dashboards and automatic refresh of slot data

## Tech Stack

- React 19
- Vite 5
- Plain CSS
- Hash-based routing (no server redirect rules needed)

## Project Structure

```
Frontend_project/
├── public/
├── src/
│   ├── api/            # API client
│   ├── components/     # Header, SlotForm, Badge, RoleGate, ...
│   ├── context/        # Auth and toast providers
│   ├── pages/          # Login, Register, Recruiter and Candidate dashboards
│   ├── utils/
│   ├── App.jsx
│   ├── router.js
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## Run Locally

```bash
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm run dev
```

The app opens at http://localhost:5173.

### Environment variable

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend base URL (no trailing slash, no `/api`) | `https://interview-slot-backend.onrender.com` |

For a local backend use `VITE_API_URL=http://localhost:5000`.

Vite reads this value at build time, so restart the dev server (or rebuild) after changing it.

## Build

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build
```

## Deployment (Vercel)

1. Import the repo into Vercel.
2. Set **Root Directory** to `Frontend_project`.
3. Build command: `npm run build`. Output directory: `dist`.
4. Add the environment variable `VITE_API_URL=https://interview-slot-backend.onrender.com`.
5. Deploy.

On the backend (Render), allow the frontend origin:

```
CORS_ORIGIN=https://interview-slot-management-system-fr-lac.vercel.app,http://localhost:5173
```

## Quick Test Flow

1. Log in as the recruiter and create a slot with a future date and time.
2. Log out, log in as the candidate, and book the slot.
3. Try booking a second slot. It should be blocked.
4. Cancel the booking and check that the slot is available again.
