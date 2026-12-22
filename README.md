# DevFlow

A full-stack developer workflow and project management dashboard built with **React (Vite)**, **Node.js / Express**, and **MongoDB (Mongoose)**. Track projects, issues, deployment pipelines, and service health from a single interface with per-user email isolation.

---

## Features

- **Per-User Data Isolation:** Email-based login sends an `x-user-email` header on every API request, enforced by backend `userScope` middleware so each user only accesses their own Projects, Issues, Deployments, and Services.
- **Dashboard & Analytics:** Overview metrics with weekly sparklines, deployment vs. issue activity trends, recent activity feed, deployment pipeline progress (`Development` → `Testing` → `Staging` → `Production`), service health donut chart, and an interactive issue priority pie chart.
- **Projects Management:**
  - Automatically formats project names in **UPPERCASE**.
  - Supports priority levels (`Low`, `Medium`, `High`, `Critical`), status (`Active`, `In Progress`, `Completed`, `On Hold`), and progress percentage.
  - Submitting an existing project name updates its priority and details in place; adding a trailing space or selecting **New copy if exists** auto-numbers duplicates (`PROJECT 2`, `PROJECT 3`, etc.) to prevent name collisions.
- **Issues, Deployments & Services:** Create, filter, resolve, and delete issues; log deployments across stages; monitor `Healthy`, `Warning`, and `Down` services.
- **Global Search & Notifications:** Search bar displays matching Projects, Issues, Deployments, and Services with priority, status, and description, and navigates directly to the selected item. The notification bell surfaces open issues and non-healthy services.

---

## Tech Stack

- **Frontend:** React 19, React Router DOM 7, Axios, Vite 8
- **Backend:** Node.js, Express 5, Mongoose 9, CORS, dotenv
- **Database:** MongoDB

---

## Project Structure

```text
DevFlow/
├── client/
│   └── vite-project/          # React + Vite frontend
│       ├── index.html
│       ├── package.json
│       └── src/
│           ├── App.jsx
│           ├── App.css
│           ├── Dashboard.jsx
│           ├── Deployment.jsx
│           ├── Issues.jsx
│           ├── Login.jsx
│           ├── PieChart.jsx
│           ├── SearchBar.jsx
│           ├── Service.jsx
│           ├── index.css
│           ├── main.jsx
│           └── project.jsx
├── server/                    # Express + Mongoose backend
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── middleware/
│   │   └── userScope.js
│   ├── models/
│   │   ├── deploy.js
│   │   ├── issue.js
│   │   ├── project.js
│   │   └── service.js
│   └── routes/
│       ├── deployRoutes.js
│       ├── issueRoutes.js
│       ├── projectRoutes.js
│       └── serviceRoutes.js
└── .gitignore
```

---

## Getting Started

### 1. Prerequisites
- Node.js (v18+ recommended)
- A MongoDB connection string (MongoDB Atlas or local MongoDB)

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `server/.env` file (based on `server/.env.example`):
```env
MONGO_URI=your_mongodb_connection_string_here
```

Start the backend server:
```bash
npm start
```
The API runs on `http://localhost:5000`.

### 3. Frontend Setup
Open a new terminal:
```bash
cd client/vite-project
npm install
npm run dev
```
The app runs on `http://localhost:5173`.

### 4. Quick Launch (Single Command)
From the repository root (`DevFlow/`), start both the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) simultaneously:
```bash
npm run dev
```

---

## API Endpoints

All `/api/*` routes (except `/api/health`) require the `x-user-email` header.

| Resource | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Projects** | `GET /api/projects`, `POST /api/projects`, `PUT /api/projects/:id`, `DELETE /api/projects/:id` |
| **Issues** | `GET /api/issues`, `POST /api/issues`, `PUT /api/issues/:id`, `DELETE /api/issues/:id` |
| **Deployments** | `GET /api/deployments`, `POST /api/deployments`, `PUT /api/deployments/:id`, `DELETE /api/deployments/:id` |
| **Services** | `GET /api/services`, `POST /api/services`, `PUT /api/services/:id`, `POST /api/services/:id/check`, `DELETE /api/services/:id` |

---

## Scripts

- **Root (`DevFlow/`):**
  - `npm run dev` — Starts both backend (`server/`) and frontend (`client/vite-project/`) simultaneously
  - `npm run server` — Starts backend only
  - `npm run client` — Starts frontend only
  - `npm run build` — Builds frontend production bundle
  - `npm run lint` — Runs frontend `oxlint`
- **Backend (`server/`):** `npm start` — Starts `server.js` on port `5000`
- **Frontend (`client/vite-project/`):**
  - `npm run dev` — Starts Vite development server (`http://localhost:5173`)
  - `npm run build` — Builds production bundle to `dist/`
  - `npm run lint` — Runs `oxlint`
