# Municipal CGRS (Citizen Grievance Redressal System)

A MERN-stack web application for citizens to file complaints/grievances with municipal authorities, and for staff (helpdesk, officers, department heads, admin) to track and resolve them.

## Tech Stack

- **Frontend:** React (Vite), Axios, React Router
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT (JSON Web Tokens), bcrypt password hashing
- **Other:** CORS, cookie-parser, morgan (logging), nodemon (dev server)

## Project Structure

```
MUNICIPAL_CGRS/
├── backend/
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── controllers/    # Auth, admin, complaint logic
│   │   ├── middleware/     # Auth & role-based access guards
│   │   ├── models/         # User, Complaint (Mongoose schemas)
│   │   ├── routes/         # /api/auth, /api/admin, /api/complaints
│   │   ├── seed/           # createAdmin.js — one-time admin seeding
│   │   ├── utils/          # ID/OTP generators, mock SMS
│   │   └── server.js       # Entry point
│   ├── .env                # Environment variables (see below)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/             # Axios instance (baseURL config)
    │   ├── components/      # Layout, shared UI components
    │   ├── context/         # Auth & Theme React contexts
    │   ├── pages/           # Login pages + role-based dashboards
    │   └── routes/          # App route definitions
    └── package.json
```

## User Roles

| Role | Login Method |
|---|---|
| `citizen` | Mobile number + OTP (auto-registers on first OTP login) |
| `admin` | Employee ID + Password |
| `helpdesk` | Employee ID + Password (created by admin) |
| `officer` | Employee ID + Password (created by admin) |
| `department_head` | Employee ID + Password (created by admin) |

Only the `admin` role has a seed script. Other staff roles must be created from the Admin Dashboard after logging in as admin.

## Prerequisites

- [Node.js](https://nodejs.org/) v18+ installed
- MongoDB running locally (`localhost:27017`) **or** a MongoDB Atlas connection string

## Local Setup

### 1. Backend

```bash
cd backend
npm install
```

Create/check `backend/.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/municipal_cgrs
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Run the backend:
```bash
npm run dev
```

Create the admin account (one-time):
```bash
npm run seed:admin
```
Default admin login:
- Employee ID: `ADM001`
- Password: `Admin@123`

### 2. Frontend

In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```

The app will be available at **http://localhost:5173**, and it talks to the backend at `http://localhost:5000/api`.

> **Note:** The frontend's API base URL is set via the `VITE_API_URL` environment variable (falls back to `http://localhost:5000/api` if not set). For deployment, create a `frontend/.env` with:
> ```
> VITE_API_URL=https://your-deployed-backend-url.com/api
> ```

## Citizen Login (Demo OTP)

Since no real SMS service is connected, the OTP is mocked:
1. Enter any valid 10-digit mobile number (starts with 6-9) on the Citizen Login page
2. Click "Send OTP" — the OTP will be displayed directly on screen as **"Demo OTP: xxxxxx"**
3. Enter that OTP to log in (a citizen account is created automatically on first login)

## Notes

- Don't reuse a `node_modules` folder copied from another machine — always run `npm install` fresh.
- Change `JWT_SECRET` to a strong, unique value before any real/public deployment.
- `npm audit` warnings on install are routine dependency advisories, not project-breaking errors.