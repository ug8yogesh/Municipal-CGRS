# Municipal Complaint & Grievance Redressal System (CGRS)

![React](https://img.shields.io/badge/React-19-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)
![License](https://img.shields.io/badge/License-MIT-blue)

A full-stack web application that enables citizens to register complaints and track their resolution through a structured workflow involving municipal staff across multiple departments.

**Live Demo:** [municipal-cgrs.vercel.app](https://municipal-cgrs.vercel.app)  
**Backend API:** [municipal-cgrs.onrender.com](https://municipal-cgrs.onrender.com)  
**GitHub Repository:** [Municipal-CGRS](https://github.com/ug8yogesh/Municipal-CGRS)

---

## Overview

Municipal-CGRS is a role-based grievance management platform that enables citizens to report civic issues and allows municipal staff to manage complaint resolution through a structured workflow.

---

## Key Highlights

- Role-Based Access Control (RBAC)
- JWT Authentication
- Complaint Escalation Workflow
- Real-Time Status Tracking
- Feedback and Rating System
- Responsive UI
- Full-stack MERN architecture
- Role-based authorization system
- Cloud deployment using Vercel and Render
- MongoDB Atlas integration
- Secure password hashing with bcryptjs

---

## Screenshots

### Homepage
![Homepage](screenshots/homepage.jpeg)

### Citizen Login
![Citizen Login](screenshots/citizen_login.jpeg)

### Staff Login
![Staff Login](screenshots/staff_login.jpeg)

### Citizen Dashboard
![Citizen Dashboard](screenshots/citizen_dashboard.jpeg)

### Officer Dashboard
![Officer Dashboard](screenshots/officer_dashboard.jpeg)

### Department Head Dashboard
![Department Head Dashboard](screenshots/departmenthead_dashboard.jpeg)

### Admin Dashboard
![Admin Dashboard](screenshots/admin_dashboard.jpeg)

---

## Architecture

```
React Frontend (Vercel)
        |
        v
Express API (Render)
        |
        v
MongoDB Atlas
```

---

## Features

**Citizen Portal**
- Register and log in via mobile number and OTP
- Submit complaints with category, department, location, and description
- Track complaint status in real time
- Submit feedback and ratings after resolution
- Reopen resolved complaints

**Admin Dashboard**
- Manage staff accounts (helpdesk, officers, department heads)
- View all complaints with filters by status, priority, and department
- Monitor system-wide analytics and complaint trends

**Helpdesk**
- Review submitted complaints
- Assign complaints to field officers
- Set priority levels (Low / Medium / High / Critical)

**Field Officer**
- View assigned complaints
- Update status (In Progress → Resolved)
- Add remarks and resolution notes
- Escalate complaints to department head

**Department Head**
- View escalated complaints
- Override decisions and close or reassign complaints

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router v7, Axios, Chart.js |
| Backend | Node.js, Express 5, ES Modules |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT (cookie-based), bcryptjs |
| Deployment | Vercel (frontend), Render (backend) |

---

## Core Collections

### User
- name
- mobile
- role
- employeeId

### Complaint
- title
- description
- status
- priority
- assignedOfficer
- citizen

---

## Project Structure

```
Municipal-CGRS/
├── frontend/               # React + Vite
│   └── src/
│       ├── pages/          # LandingPage, CitizenDashboard, AdminDashboard,
│       │                   # OfficerDashboard, DepartmentHeadDashboard, etc.
│       ├── components/
│       ├── api/
│       ├── context/
│       └── routes/
└── backend/                # Express API
    └── src/
        ├── config/         # MongoDB connection
        ├── controllers/    # auth, admin, complaints
        ├── middleware/      # JWT auth, role-based access
        ├── models/         # User, Complaint
        ├── routes/         # authRoutes, adminRoutes, complaintRoutes
        ├── seed/           # Admin seeder
        └── utils/
```

---

## Complaint Lifecycle

```
Submitted → Under Review → Assigned → In Progress → Resolved → Closed
                                              ↓
                                         Escalated → (Department Head review)
                                              ↓
                                         Reopened
```

---

## Roles

| Role | Access |
|---|---|
| `citizen` | Submit & track own complaints |
| `helpdesk` | Assign complaints to officers |
| `officer` | Resolve or escalate assigned complaints |
| `department_head` | Handle escalated complaints |
| `admin` | Full system access |

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB (local) or MongoDB Atlas URI

### Backend

```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET
npm install
npm run dev
```

### Frontend

```bash
cd frontend
cp .env.example .env
# Set # Local Development
VITE_API_URL=http://localhost:5000/api

# Production
# VITE_API_URL=https://municipal-cgrs.onrender.com/api
npm install
npm run dev
```

### Development Admin Account

Generate a development admin account using:

```bash
npm run seed:admin
```

A demo admin account is provided for evaluation purposes only.
Change all credentials before production deployment.

> **Demo Access**
> - **Employee ID:** `ADM001`
> - **Password:** `Admin@123`

---

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=https://municipal-cgrs.vercel.app
```

### Frontend (`frontend/.env`)

```env
# Local Development
VITE_API_URL=http://localhost:5000/api

# Production
# VITE_API_URL=https://municipal-cgrs.onrender.com/api
```

---

## Deployment

| Service | Platform | Config |
|---|---|---|
| Frontend | Vercel | Root: `frontend`, Framework: Vite |
| Backend | Render | Root: `backend`, Start: `node src/server.js` |
| Database | MongoDB Atlas | M0 free tier |

---

## API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/staff/login
POST   /api/auth/logout

GET    /api/complaints
POST   /api/complaints
GET    /api/complaints/:id
PATCH  /api/complaints/:id/status
PATCH  /api/complaints/:id/assign
PATCH  /api/complaints/:id/escalate
PATCH  /api/complaints/:id/feedback

GET    /api/admin/users
POST   /api/admin/users
PATCH  /api/admin/users/:id
DELETE /api/admin/users/:id
```

---

## Project Statistics

- 5 User Roles
- Complaint Escalation Workflow
- JWT Authentication
- MongoDB Atlas Cloud Database
- RESTful API Architecture
- Deployed on Vercel and Render

---

## Future Enhancements

- Email Notifications
- SMS Alerts
- AI-based Complaint Categorization
- GIS Location Tracking
- Mobile Application

---

## License

This project is licensed under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Yogesh U G**

- 🎓 IT — Anna University Student
- 🐙 GitHub: [https://github.com/ug8yogesh](https://github.com/ug8yogesh)

---

<div align="center">
  🌟 If you found this project useful, consider giving it a star on GitHub!
</div>