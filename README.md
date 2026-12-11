# Sweety – Blood Glucose Tracker

A full-stack glucose-reading tracker built with React, Vite, Node.js, Express and PostgreSQL.

## Features
- Registration/login with bcrypt password hashing and JWT bearer authentication.
- User-scoped glucose reading CRUD.
- Four daily slots: morning fasting, after breakfast, after lunch and after dinner.
- Integer glucose values from 40 to 600; future dates and duplicate daily slots are rejected.
- Daily, month-to-date and previous-calendar-month reports.
- PostgreSQL constraints, indexes and future-date trigger.
- Jest/Supertest backend tests.

## Requirements
- Node.js 18+
- PostgreSQL 14+
- npm

## 1. Database setup
Create a database:
```bash
sudo -u postgres psql
CREATE DATABASE sweety_db;
\q
```
Apply schema:
```bash
psql "postgresql://postgres:YOUR_PASSWORD@localhost:5432/sweety_db" -f backend/database/schema.sql
```

## 2. Backend
```bash
cd backend
cp .env.example .env
# Edit DATABASE_URL and replace JWT_SECRET with a long random secret.
npm install
npm run seed
npm run dev
```
Backend runs at `http://localhost:5000`. Health endpoint: `GET /api/health`.

Demo account (development only):
- Email: `demo@sweety.local`
- Password: `Demo@12345`

Seed readings are generated relative to the current date and include the previous month.

## 3. Frontend
In another terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.

## 4. Tests
Create a separate test database and apply the same schema:
```bash
sudo -u postgres createdb sweety_test
```
Set `TEST_DATABASE_URL` in `backend/.env` to that database. Then:
```bash
cd backend
npm test
```
Tests use the configured test database and truncate its tables before each test. Never point `TEST_DATABASE_URL` at production or valuable data.

## API
All successful and error responses use `{ success, message, data }` / `{ success, message, errors }`.

### Public
- `POST /api/auth/register` `{ name, email, password }`
- `POST /api/auth/login` `{ email, password }`

### Authenticated (`Authorization: Bearer <token>`)
- `GET /api/auth/me`
- `POST /api/readings` `{ reading_date, time_slot, glucose_value }`
- `GET /api/readings?date=YYYY-MM-DD`
- `GET /api/readings?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `GET /api/readings/:id`
- `PUT /api/readings/:id` `{ reading_date, time_slot, glucose_value }`
- `DELETE /api/readings/:id`
- `GET /api/reports/daily?date=YYYY-MM-DD`
- `GET /api/reports/month-to-date`
- `GET /api/reports/previous-month`

### Slot values
`morning_fasting`, `after_breakfast`, `after_lunch`, `after_dinner`.

## Security notes
- Passwords are stored as bcrypt hashes; JWT secret and database credentials are environment variables.
- This assignment uses bearer tokens held in browser localStorage for simplicity. This is vulnerable to token theft if an XSS vulnerability exists; a production deployment should consider secure, HttpOnly, SameSite cookies and CSRF protections.
- Configure `CLIENT_URL` for the deployed frontend, use HTTPS, rotate secrets, and use a least-privilege database role in deployment.
- No clinical interpretation or medical advice is provided.

## Troubleshooting
- `ECONNREFUSED`: ensure PostgreSQL is running and `DATABASE_URL` is correct.
- `relation does not exist`: apply `backend/database/schema.sql`.
- CORS error: ensure backend `CLIENT_URL` matches the frontend origin.
- Tests fail to connect: create the separate test database and set `TEST_DATABASE_URL`.
=======
# Sweety-Blood-Glucose-Tracker-MERN-PostgreSQL-
Sweety – Blood Glucose Tracker is a full-stack web application built using React, Node.js, Express.js, and PostgreSQL. It allows users to securely record, monitor, and track blood glucose levels, view reading history, and analyze glucose trends through an intuitive dashboard.
## Assumptions and Technical Decisions

During development, the following assumptions were made:

1. **Glucose Measurement:** Blood glucose readings are recorded in mg/dL.
2. **User Authentication:** Each user can access only their own glucose readings.
3. **Database:** PostgreSQL is used to store user accounts and glucose reading history.
4. **Pagination:** The readings API returns 20 records per page by default.
5. **Dashboard:** Glucose trends are displayed using historical readings stored in the database.
6. **Date and Time:** Reading timestamps are stored consistently and displayed in the user's local time zone.
7. **Development Environment:** Docker Compose is used to run the frontend, backend, and PostgreSQL database.

If any requirement was unclear, a reasonable assumption was made and documented to keep development moving.

