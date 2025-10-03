# Backend (Express + MongoDB)

This folder contains the Express/MongoDB backend for the appointment booking app.

## Quick start

1. Install dependencies

```powershell
cd backend
npm install
```

2. Create `.env` file (copy from `.env.example` if present). Required variables:

- `MONGO_URI` — MongoDB connection string (e.g., mongodb://localhost:27017/appointments)
- `JWT_SECRET` — secret used to sign JWTs (set a secure value in production)
- `PORT` — optional (default 4000)
- `CORS_ORIGIN` — optional; origin allowed for CORS in production
- `ALLOW_BUSINESS_REGISTRATION` — optional; set to `true` to allow creating business accounts via the public register endpoint
- `RATE_LIMIT_MAX` and `AUTH_RATE_LIMIT_MAX` — optional; rate limiting configuration

3. Run in dev mode (nodemon recommended)

```powershell
npm run dev
```

4. Available endpoints (high level)

- `POST /api/auth/register` — register a user (role: customer|business)
- `POST /api/auth/login` — login
- `GET /api/appointments/businesses/list` — public list of available businesses
- `POST /api/appointments` — create appointment (customer only)
- `PUT /api/appointments/:id` — update appointment (customer only, restrictions apply)
- `DELETE /api/appointments/:id` — cancel appointment (customer only, restrictions apply)
- `GET /api/appointments` — business view of upcoming week appointments (business only)
- `PATCH /api/appointments/:id/status` — business changes appointment status

## Testing & Debugging

- There is a simple debug route: `GET /api/debug/users` (counts of business/customer users). Disable or protect this in production.

## Production

- Ensure `JWT_SECRET` is set securely and rotate periodically.
- Use a secure MongoDB user & network rules.
- Consider email verification and admin approval for business accounts.

***
