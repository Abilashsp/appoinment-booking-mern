# Appointment Booking (MERN)

This repository contains a minimal, production-minded appointment booking application.

- Backend: Express + MongoDB (Mongoose), JWT auth, appointment API
- Frontend: React (Vite + TypeScript), Tailwind CSS

This README provides a quick start and pointers. For package-specific instructions see `backend/README.md` and `frontend/README.md`.

Quick start (development)

1. Install dependencies

   ```powershell
   # from repository root
   npm --prefix ./backend install
   npm --prefix ./frontend install
   ```

2. Configure environment

   - Copy `.env.example` (if present) to `backend/.env` and fill in values (MONGO_URI, JWT_SECRET). See `backend/README.md` for details.

3. Start backend and frontend in separate terminals

   ```powershell
   # backend
   npm --prefix ./backend run dev

   # frontend
   npm --prefix ./frontend run dev
   ```

Architecture and important notes

- Auth: email/password using bcrypt + JWT. Tokens live on the client (localStorage) and are sent in `Authorization: Bearer <token>`.
- Roles: `customer` and `business`. Business registration can be limited by setting `ALLOW_BUSINESS_REGISTRATION=true` in env.
- Appointment rules: customers may create appointments only within the upcoming week; the backend prevents overlapping appointments and enforces valid state transitions. Businesses may change appointment status following the allowed transition matrix.

Security & production reminders

- Set `JWT_SECRET` to a secure value in production.
- Set `CORS_ORIGIN` to your frontend origin in production.
- Consider adding email verification and admin approval before allowing business accounts in production.

Where to go next

- `backend/README.md` — details to run the backend and available env vars.
- `frontend/README.md` — how to run the frontend and available scripts.
