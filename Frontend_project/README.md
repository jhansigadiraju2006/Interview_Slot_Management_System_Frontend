# Interview Slot Management – Frontend

React + Vite client for the FSD-27 backend. See the root `README.md` for the full project documentation.

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000
npm run dev              # http://localhost:5173
npm run build            # production build in dist/
```

Routing uses the URL hash (`#/login`, `#/candidate`, `#/recruiter`), so the built `dist/` folder works on any
static host (Netlify, Vercel, Render Static Site, GitHub Pages) without redirect rules.

Deploying: set `VITE_API_URL` to the backend URL as a build-time environment variable, then add the frontend's
URL to the backend's `CORS_ORIGIN`.
