# Nexus EMS Backend (Express + Mongoose)

## Overview
This is a production-ready backend scaffold for the Nexus EMS app using Node.js, Express, MongoDB (Mongoose), JWT authentication, and role-based access control.

## Structure
- `server.js` - entry point
- `config/db.js` - MongoDB connection
- `models/User.js` - User model example
- `controllers/` - business logic for routes
- `routes/` - route definitions
- `middleware/` - auth, error handler, async wrapper
- `utils/` - token generator, helpers

## Quickstart
1. Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.

2. Install dependencies:

```bash
cd backend
npm install
```

3. Start in development:

```bash
npm run dev
```

**Windows (PowerShell) quick start**

```powershell
# Copy example env (only if you don't have .env yet)
Copy-Item .env.example .env

# Install and run
npm install
npm run dev

# Optional helper script
./run-local.ps1
```


4. Start in production:

```bash
npm start
```

## API examples
- POST `/api/auth/register` - register: { name, email, password }
- POST `/api/auth/login` - login: { email, password }
- GET `/api/auth/profile` - protected, get current user
- GET `/api/users` - admin-only: list users

## Notes
- Uses JWT (in `Authorization: Bearer <token>` header).
- Passwords hashed with bcrypt in model pre-save hook.
- Global error handler returns stack traces in development.
- Security: `helmet` and `cors` configured.

## Integration with React frontend
- Run backend on a port (default `5000`) and set your React app's API base URL to `http://localhost:5000` (or add a proxy in dev).

