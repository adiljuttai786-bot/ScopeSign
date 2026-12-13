# ScopeSign — Client Project & Scope Approval Portal

Full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application for software & app development agencies to manage client projects, milestones, scope-change requests, and timestamped approvals.

**Owner:** Muhammad Adil

---

## Project Structure

```text
scopesign/
├── frontend/                       # Frontend (React + Vite + Tailwind CSS)
│   ├── index.html                  # App entry HTML & Google Fonts
│   ├── vite.config.js              # Vite config & /api proxy to backend
│   └── src/
│       ├── main.jsx                # React root mount
│       ├── index.css               # Tailwind CSS & custom utilities
│       ├── App.jsx                 # Main state, routing & API integration
│       └── components/
│           ├── PublicPortal.jsx    # Landing page, service selector, estimator & request tracker
│           ├── AuthModals.jsx      # Client Sign In / Create Account & secret Owner Login
│           ├── ClientPortal.jsx    # Client progress tracker, approvals, profile & chat
│           ├── OwnerDashboard.jsx  # Owner command center, requests, milestones & audit log
│           └── SharedUI.jsx        # Reusable badges, toasts & CRUD/confirmation modals
│
└── backend/                        # Backend (Node.js + Express + MongoDB)
    ├── index.js                    # Express REST API (/api/v1/*) & MongoDB/local persistence
    ├── .env.example                # Environment variable template (PORT, JWT_SECRET, MONGODB_URI)
    ├── middleware/
    │   └── auth.js                 # JWT authentication & RBAC (agency vs client)
    └── models/
        └── Schemas.js              # Mongoose schemas (User, Workspace, ServiceRequest)
```

---

## Quick Start (Local Development)

1. **Backend (`backend/`):**
   ```bash
   cd backend
   npm install
   cp .env.example .env   # Add your MONGODB_URI and OWNER_PASSWORD
   node index.js          # Runs on http://localhost:5000
   ```

2. **Frontend (`frontend/`):**
   ```bash
   cd frontend
   npm install
   npm run dev            # Runs on http://localhost:5173
   ```

---

## Portal Access
- **Client Portal:** Click **Create Account** or **Client Sign In** in the navbar.
- **Owner Dashboard (Secret Pathway):** Visit `/?owner=adil`, `#owner-portal`, press `Ctrl + Shift + O`, or double-click the ScopeSign logo in the footer.
