# HireFlow — Smart Job Portal & Career Management Platform

**Discover Opportunities. Build Your Future.**

HireFlow is a full-stack recruitment SaaS and career management platform built with **React 19, TypeScript, Tailwind CSS, Framer Motion, Recharts, Zustand, Axios, Python Django, Django REST Framework, SimpleJWT, and PostgreSQL**.

## Architecture

```text
HireFlow/
├── backend/                  # Django 5 + DRF + SimpleJWT API
│   ├── config/               # Settings (PostgreSQL + SQLite fallback), URLs, WSGI
│   ├── accounts/             # Custom User, CandidateProfile, RecruiterProfile, JWT Auth
│   ├── companies/            # Company profiles & verification
│   ├── jobs/                 # Job listings, SavedJob, filters & seed_hireflow command
│   ├── applications/         # Job applications & rich status timeline
│   ├── resumes/              # Resume upload & file validation
│   ├── interviews/           # Interview scheduling & calendar
│   ├── notifications/        # Real-time notification center API
│   └── dashboard/            # Candidate, Recruiter & Admin analytics aggregations
└── frontend/                 # React 19 + TypeScript + Vite + Tailwind CSS
    └── src/
        ├── components/       # Navbar, Footer, ThemeStudioModal, CommandPalette, JobCard, ApplyModal
        ├── pages/            # Landing, JobDiscovery, JobDetail, Companies, CandidateDashboard,
        │                     # ApplicationTracker, ProfileResume, RecruiterDashboard, AdminDashboard
        └── store/            # Auth, Theme Studio & Toast Zustand stores
```

## Quick Start

### 1. Backend (Django REST API)
```powershell
cd backend
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_hireflow
.\.venv\Scripts\python.exe manage.py runserver 8000
```

> **PostgreSQL**: Copy `backend\.env.example` to `backend\.env` and set `USE_POSTGRES=true` along with your PostgreSQL credentials. When `USE_POSTGRES=false`, Django runs out-of-the-box with SQLite.

### 2. Frontend (React 19 + Vite)
```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite automatically proxies `/api` and `/media` requests to `http://127.0.0.1:8000`.

## Demo Accounts (1-Click Buttons on `/login`)
- **Candidate**: `alex.rivera@hireflow.io` / `Demo1234!`
- **Recruiter**: `elena.vance@hireflow.io` / `Demo1234!`
- **Admin**: `admin@hireflow.io` / `Demo1234!`
