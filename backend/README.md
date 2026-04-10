# Wishtune API

## Architecture

```txt
backend/src
├── controllers   # request/response handlers only
├── services      # business logic
├── models        # data model layer (in-memory for now)
├── routes        # API routing only
├── middlewares   # auth, security, validation, logging, error handling
├── utils         # shared helpers
├── validators    # zod schemas
├── config        # env + logger config
├── constants     # app/constants
└── app.js        # express app composition
```

## Security and Reliability

- Helmet for security headers
- CORS allow-list config (`ALLOWED_ORIGINS`)
- Rate limiting (`RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS`)
- Input validation with Zod
- Input sanitization before business logic
- JWT verification middleware
- Structured logging with Pino + Pino HTTP
- Centralized error middleware

Stable error shape:

```json
{
  "error": "Human readable message",
  "code": "MACHINE_READABLE_CODE"
}
```

## Configure

```bash
cd /Users/viveksuyal/Downloads/wishtune./backend
cp .env.example .env
```

Important env values:

- `EMAIL_MODE=log|sendgrid|smtp`
- `EMAIL_FROM` + provider key
- `JWT_SECRET` (required in production)
- `JWT_EXPIRES_IN` (default `7d`)
- `AUTH_CODE_LENGTH` (default `6`)
- `AUTH_CODE_TTL_MS` (default `600000`)
- `AUTH_CODE_MAX_ATTEMPTS` (default `5`)
- `AUTH_REQUEST_LIMIT_WINDOW_MS` + `AUTH_REQUEST_LIMIT_MAX`
- `AUTH_VERIFY_LIMIT_WINDOW_MS` + `AUTH_VERIFY_LIMIT_MAX`
- `AUTH_COOKIE_NAME` / `AUTH_COOKIE_MAX_AGE_MS`
- `AUTH_COOKIE_SAME_SITE` / `AUTH_COOKIE_SECURE`

## Run

```bash
cd /Users/viveksuyal/Downloads/wishtune./backend
npm install
npm run dev
```

API default URL: `http://localhost:8787`

## Endpoints

### Health
- `GET /health`

### Funnel
- `POST /api/lead/capture`
- `POST /api/email/send-order` (auth cookie/JWT required)

### Auth (email code)
- `POST /api/auth/request-code` body: `{ "email": "x@y.com" }`
- `POST /api/auth/verify-code` body: `{ "email": "x@y.com", "code": "123456" }`
- `POST /api/auth/logout`
- `GET /api/auth/me` (auth cookie/JWT required)

Auth uses a single OTP flow: existing users are logged in, new users are auto-created on successful code verification. On verify, backend sets an HttpOnly auth cookie.

### Library
- `GET /api/library` (auth cookie/JWT required)

## Frontend Integration

- Dev: Vite proxy routes `/api/*` to backend.
- Prod: set explicit backend URL via frontend env (`VITE_API_BASE_URL` and/or webhook URLs).
