# Tandoori Nights — Preston, Paignton

Full-stack web application for **Tandoori Nights** (`286 Torquay Road, Preston, Paignton, TQ3 2EU` | `01803 522364`), cleanly separated into `backend/` and `frontend/`.

## Project Structure
- `backend/` — Express + TypeScript REST API (`http://localhost:4000`), salted `scrypt` password hashing, HS256 JWT sessions, and `backend/data/auth-db.json`
- `frontend/` — Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Zustand (`http://localhost:3000`), proxying `/api/*` to the backend

## Running Locally
```bash
# Install dependencies (once per folder)
npm install --prefix backend
npm install --prefix frontend

# Start both backend (port 4000) and frontend (port 3000)
npm run dev
```

Or run them separately:
```bash
npm run dev:backend
npm run dev:frontend
```

## Verification
```bash
npm run lint
npm run typecheck
npm run build
```
