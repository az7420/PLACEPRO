<div align="center">

<br/>

```
██████╗ ██╗      █████╗  ██████╗███████╗██████╗ ██████╗  ██████╗
██╔══██╗██║     ██╔══██╗██╔════╝██╔════╝██╔══██╗██╔══██╗██╔═══██╗
██████╔╝██║     ███████║██║     █████╗  ██████╔╝██████╔╝██║   ██║
██╔═══╝ ██║     ██╔══██║██║     ██╔══╝  ██╔═══╝ ██╔══██╗██║   ██║
██║     ███████╗██║  ██║╚██████╗███████╗██║     ██║  ██║╚██████╔╝
╚═╝     ╚══════╝╚═╝  ╚═╝ ╚═════╝╚══════╝╚═╝     ╚═╝  ╚═╝ ╚═════╝
```

# 🎓 PlacePro — College Placement Management System

**A full-stack, production-grade platform that bridges students and their dream careers.**

[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://mysql.com/)
[![Vite](https://img.shields.io/badge/Vite-Build-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)

<br/>

> *"From campus to career — one platform to rule them all."*

</div>

---

## 📌 Table of Contents

- [✨ Overview](#-overview)
- [🔥 Features](#-features)
- [🏗️ Architecture](#️-architecture)
- [🛠️ Tech Stack](#️-tech-stack)
- [🗄️ Database Schema](#️-database-schema)
- [🚀 Getting Started](#-getting-started)
- [📡 API Reference](#-api-reference)
- [👥 User Roles](#-user-roles)
- [📁 Project Structure](#-project-structure)
- [🔐 Security](#-security)
- [⚙️ Environment Variables](#️-environment-variables)
- [📸 Screenshots](#-screenshots)

---

## ✨ Overview

**PlacePro** is a comprehensive **College Placement Management System** built to digitize and streamline the entire campus recruitment lifecycle. From student registration and profile management to job postings, company interactions, application tracking, and final placement records — PlacePro handles it all in a single, elegant platform.

> Built with a modern, dark-themed UI powered by **React 18**, **Framer Motion** animations, and a **RESTful Node.js/Express** backend connected to a **MySQL** relational database.

---

## 🔥 Features

### 🧑‍💼 Admin Portal
| Feature | Description |
|--------|-------------|
| 📊 **Analytics Dashboard** | Real-time stats — total students, active jobs, applications, and placement rates with Recharts visualizations |
| 🏢 **Company Management** | Add, edit, and delete recruiting companies with industry, location, and website info |
| 💼 **Job Listings** | Post and manage job openings with salary ranges, deadlines, and job types |
| 👨‍🎓 **Student Management** | View, filter, and manage all registered students and their academic profiles |
| 📋 **Application Tracking** | Monitor all applications with status pipeline: `Pending → Shortlisted → Offered → Placed / Rejected` |
| 🏆 **Placements Record** | Finalize and record placed students with package details |

### 🎓 Student Portal
| Feature | Description |
|--------|-------------|
| 🏠 **Personal Dashboard** | Personalized view of application status, active opportunities, and placement results |
| 🔍 **Browse Jobs** | Explore live job openings filtered by company, salary, or job type |
| 📝 **One-Click Apply** | Apply to positions instantly and track application history |
| 👤 **Profile Management** | Edit academic details, CGPA, skills, branch, and contact information |
| 📄 **My Applications** | Full lifecycle view of all submitted applications and their current statuses |
| 🏅 **Placement Results** | View confirmed placement outcomes including company and package |

### 🔐 Authentication & Security
- **JWT-based** role authentication (`admin` / `student`)
- **bcrypt** password hashing (salt rounds: 10)
- Protected routes with role-based access control
- Auto-seeded admin account on first launch

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          CLIENT BROWSER                         │
│                                                                 │
│   ┌───────────────────────────────────────────────────────┐    │
│   │              React 18 + Vite Frontend                 │    │
│   │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │    │
│   │  │  Admin   │  │ Student  │  │  Auth (Login /   │   │    │
│   │  │  Portal  │  │  Portal  │  │    Register)     │   │    │
│   │  └──────────┘  └──────────┘  └──────────────────┘   │    │
│   │                                                       │    │
│   │  ┌─────────────────────────────────────────────────┐ │    │
│   │  │  Context API (AuthContext) + React Router DOM   │ │    │
│   │  └─────────────────────────────────────────────────┘ │    │
│   └───────────────────────────────────────────────────────┘    │
│                         │  Axios (REST)                        │
└─────────────────────────┼───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Node.js + Express API                       │
│                     (localhost:5000)                            │
│                                                                 │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌─────────────┐  │
│  │  /auth   │  │ /students │  │ /company │  │    /jobs    │  │
│  └──────────┘  └───────────┘  └──────────┘  └─────────────┘  │
│  ┌────────────────────┐  ┌──────────────────────────────────┐  │
│  │   /applications    │  │          /placements             │  │
│  └────────────────────┘  └──────────────────────────────────┘  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │        JWT Auth Middleware + Error Middleware            │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────────┘
                          │  mysql2
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      MySQL Database                             │
│                     (placement_db)                              │
│                                                                 │
│  ┌──────────┐  ┌─────────┐  ┌─────────┐  ┌────────────────┐  │
│  │  student  │  │  company│  │   job   │  │  application   │  │
│  └──────────┘  └─────────┘  └─────────┘  └────────────────┘  │
│                                                                 │
│  ┌──────────┐  ┌───────────────────┐  ┌──────────────────┐   │
│  │placement │  │ application_status│  │   auth_users     │   │
│  └──────────┘  └───────────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| ⚛️ React | 18.2 | UI Framework |
| ⚡ Vite | 5.2 | Build Tool & Dev Server |
| 🎨 Tailwind CSS | 3.4 | Utility-first Styling |
| 🎬 Framer Motion | 11.1 | Animations & Transitions |
| 🗺️ React Router DOM | 6.22 | Client-side Routing |
| 📊 Recharts | 2.12 | Data Visualization |
| 🔔 React Hot Toast | 2.4 | Notification System |
| 🖼️ Lucide React | 0.378 | Icon Library |
| 🌐 Axios | 1.6 | HTTP Client |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| 🟢 Node.js | LTS | Runtime Environment |
| 🚂 Express | 4.19 | Web Framework |
| 🔐 JWT | 9.0 | Authentication Tokens |
| 🔒 bcryptjs | 2.4 | Password Hashing |
| 🗃️ mysql2 | 3.9 | MySQL Driver |
| ✅ express-validator | 7.0 | Input Validation |
| 🌍 dotenv | 16.4 | Environment Config |
| 🔄 Nodemon | 3.1 | Dev Hot Reload |

### Database
| Technology | Purpose |
|-----------|---------|
| 🐬 MySQL | Relational Database |

---

## 🗄️ Database Schema

```sql
placement_db
│
├── student           → student_id, name, email, cgpa, branch, batch, phone
├── company           → company_id, name, industry, website, location, description
├── job               → job_id, company_id*, title, salary_min, salary_max, deadline, job_type
├── application       → application_id, student_id*, job_id*, status_id*, applied_date
├── application_status → status_id, status_name  [pending|shortlisted|offered|placed|rejected]
├── placement         → placement_id, student_id*, company_id*, package, placement_date
└── auth_users        → id, email, password_hash, role [admin|student], student_id*
                                     (* = foreign key)
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- ✅ **Node.js** (v18 or higher) — [Download](https://nodejs.org/)
- ✅ **MySQL** (v8.0 or higher) — [Download](https://mysql.com/)
- ✅ **Git** — [Download](https://git-scm.com/)

---

### ⚡ Quick Start (Windows)

> The project includes batch scripts for one-click setup!

```batch
# Step 1 — Install all dependencies
install.bat

# Step 2 — Start both servers
start.bat
```

---

### 🔧 Manual Setup

#### 1. Clone the Repository

```bash
git clone https://github.com/your-username/placepro.git
cd placepro
```

#### 2. Set Up the Database

```sql
-- In MySQL Workbench or CLI:
CREATE DATABASE placement_db;
USE placement_db;

-- Run your existing schema, then optionally run:
-- database_setup.sql  (for sample data)
```

#### 3. Configure the Backend

```bash
cd backend
```

Create a `.env` file:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=placement_db
DB_PORT=3306

JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000

ADMIN_EMAIL=admin@college.edu
ADMIN_PASSWORD=admin123
```

Install dependencies and start the backend:

```bash
npm install
npm run dev
```

> 🟢 Backend will be live at **http://localhost:5000**

#### 4. Configure the Frontend

```bash
cd ../frontend
npm install
npm run dev
```

> 🎨 Frontend will be live at **http://localhost:5173**

---

### 🔑 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| 👑 Admin | `admin@college.edu` | `admin123` |
| 🎓 Student | *(Register via UI)* | *(Set during registration)* |

> ⚠️ **Change the admin password** after your first login in production!

---

## 📡 API Reference

### 🔐 Authentication
```
POST   /api/auth/login          → Login (admin or student)
POST   /api/auth/register       → Register new student account
```

### 👨‍🎓 Students
```
GET    /api/students            → Get all students (Admin)
GET    /api/students/:id        → Get student by ID
POST   /api/students            → Create student profile
PUT    /api/students/:id        → Update student profile
DELETE /api/students/:id        → Delete student (cascade)
```

### 🏢 Companies
```
GET    /api/companies           → Get all companies
GET    /api/companies/:id       → Get company by ID
POST   /api/companies           → Add new company (Admin)
PUT    /api/companies/:id       → Update company (Admin)
DELETE /api/companies/:id       → Delete company (Admin)
```

### 💼 Jobs
```
GET    /api/jobs                → Get all active jobs
GET    /api/jobs/:id            → Get job details
POST   /api/jobs                → Post new job (Admin)
PUT    /api/jobs/:id            → Update job (Admin)
DELETE /api/jobs/:id            → Delete job (Admin)
```

### 📋 Applications
```
GET    /api/applications        → Get all applications (Admin)
GET    /api/applications/:id    → Get single application
POST   /api/applications        → Submit application (Student)
PUT    /api/applications/:id    → Update application status (Admin)
DELETE /api/applications/:id    → Delete application
```

### 🏆 Placements
```
GET    /api/placements          → Get all placements
POST   /api/placements          → Record placement (Admin)
DELETE /api/placements/:id      → Remove placement record
```

### 🩺 Health Check
```
GET    /api/health              → API status & timestamp
```

---

## 👥 User Roles

### 👑 Admin
- Full CRUD access to all entities
- Manages companies, jobs, students, applications, and placements
- Views analytics dashboard with placement statistics
- Approves/rejects/updates application statuses

### 🎓 Student
- Self-registration and profile management
- Browse active job listings
- Submit and track applications
- View personal placement results

---

## 📁 Project Structure

```
📦 COLLEGE PLACEMENT MANAGEMENT SYSTEM
├── 📄 README.md
├── 📄 database_setup.sql        ← DB setup + sample data
├── 🖥️  install.bat              ← One-click dependency installer
├── 🚀 start.bat                 ← One-click server starter
│
├── 🗂️  backend/
│   ├── 📄 server.js             ← Entry point, middleware, DB init
│   ├── 📁 config/
│   │   └── db.js               ← MySQL connection pool
│   ├── 📁 routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── companyRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── applicationRoutes.js
│   │   └── placementRoutes.js
│   ├── 📁 controllers/
│   │   └── placementController.js
│   ├── 📁 models/
│   │   ├── authModel.js
│   │   ├── studentModel.js
│   │   ├── companyModel.js
│   │   ├── jobModel.js
│   │   ├── applicationModel.js
│   │   └── placementModel.js
│   └── 📁 middleware/
│       ├── authMiddleware.js    ← JWT verification + role guard
│       └── errorMiddleware.js
│
└── 🗂️  frontend/
    ├── 📄 index.html
    ├── 📄 vite.config.js
    ├── 📄 tailwind.config.js
    └── 📁 src/
        ├── App.jsx              ← Routes + Auth-gated navigation
        ├── main.jsx
        ├── index.css
        ├── 📁 api/             ← Axios API service calls
        ├── 📁 context/
        │   └── AuthContext.jsx ← JWT decode + global auth state
        ├── 📁 components/
        │   ├── Sidebar.jsx     ← Animated role-based navigation
        │   ├── Navbar.jsx
        │   ├── DashboardLayout.jsx
        │   ├── ProtectedRoute.jsx
        │   └── ui.jsx          ← Reusable UI primitives
        └── 📁 pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── admin/
            │   ├── Dashboard.jsx      ← Charts + KPI cards
            │   ├── Students.jsx
            │   ├── Companies.jsx
            │   ├── Jobs.jsx
            │   ├── Applications.jsx
            │   └── Placements.jsx
            └── student/
                ├── Dashboard.jsx
                ├── Jobs.jsx
                ├── MyApplications.jsx
                ├── PlacementResult.jsx
                └── Profile.jsx
```

---

## 🔐 Security

| Mechanism | Implementation |
|----------|---------------|
| 🔑 **Password Hashing** | bcrypt with 10 salt rounds |
| 🎟️ **Token Auth** | JWT signed with secret key, expires per config |
| 🛡️ **Route Protection** | `authMiddleware` verifies token on all protected routes |
| 🎭 **Role-Based Access** | Middleware checks `role` claim — `admin` or `student` |
| 🚫 **CORS Policy** | Restricted to `localhost:5173` in development |
| ✅ **Input Validation** | `express-validator` validates all incoming request bodies |
| 🗑️ **Cascade Delete** | Foreign key constraints handled with temporary disable for safe deletion |

---

## ⚙️ Environment Variables

| Variable | Description | Default |
|---------|-------------|---------|
| `DB_HOST` | MySQL host | `localhost` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | *(required)* |
| `DB_NAME` | Database name | `placement_db` |
| `DB_PORT` | MySQL port | `3306` |
| `JWT_SECRET` | Secret for signing JWTs | *(required, keep secret!)* |
| `PORT` | Backend server port | `5000` |
| `ADMIN_EMAIL` | Default admin email | `admin@college.edu` |
| `ADMIN_PASSWORD` | Default admin password | `admin123` |

---

## 🤝 Contributing

1. **Fork** the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. Open a **Pull Request**

---

## 📄 License

This project is built for academic and educational purposes.

---

<div align="center">

**Built with ❤️ using React, Node.js, and MySQL**

*PlacePro — Empowering students. Enabling careers. Elevating colleges.*

</div>
