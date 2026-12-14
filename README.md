# TaskFlow — To-Do List Web App

A full-stack to-do list web application with user authentication, server-side persistence and strict per-user data isolation. 

---

## What Was Built

- **Authentication**
  - Sign up with email and password, log in, and log out.
  - Passwords hashed with **bcrypt** (never stored in plain text).
  - Stateless JWT session persisted in `localStorage` across page refreshes until logout or token expiry (7 days).
  - Protected routes: signed-out visitors are redirected to `/login` and cannot reach list data.
  - Clear error messages for empty fields, duplicate accounts, wrong credentials, and invalid inputs.
- **Lists**
  - Create, rename, and delete lists (with confirmation).
  - Users only see and access their own lists.
- **Items**
  - Add, edit, toggle done / not done, and delete items.
  - Done items are visually struck through and muted.
  - Each list displays its open item count in real time.
- **Data & Security**
  - All lists and items are stored on the server (SQL database).
  - Data persists across browsers and devices.
  - Every list/item endpoint enforces `owner_id == current_user.id`; cross-user access via URL or API tampering returns `404`.
  - Secrets and configuration are kept out of version control via `.env`.
- **Responsive UI**
  - Mobile-friendly layout (collapsing sidebar) and desktop layout.
  - Clean branded login/signup screens and dashboard.

---

## Stack & Hosting

| Layer | Technology |
|---|---|
| **Frontend** | React (Create React App), React Router, Axios, plain CSS |
| **Backend** | Python, FastAPI, SQLAlchemy, Pydantic, Passlib (bcrypt), python-jose (JWT) |
| **Database** | PostgreSQL (Neon) in production |
| **Hosting** | Frontend: Vercel· Backend: Render · Database: Neon (Postgres) |

*(Update the Hosting row with your live URLs once deployed.)*

---

## Project Structure

```text
to-do_list_ATFAI/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── items.py
│   │   │   └── lists.py
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Signup.jsx
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── index.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**
- **Git**

---

## How to Run Locally

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd to-do_list_ATFAI
```

### 2. Backend setup

```bash
cd backend
```

Create and activate a virtual environment:

```bash
# macOS / Linux
python3 -m venv venv
source venv/bin/activate

# Windows (PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

> If `passlib` raises a bcrypt compatibility warning/error, pin `bcrypt==4.0.1`.

Configure environment variables:

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Ensure `backend/.env` contains:

```env
DATABASE_URL=sqlite:///./todo.db
SECRET_KEY=change-me-to-a-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
FRONTEND_URL=http://localhost:3000
```

> For production or cloud development, replace `DATABASE_URL` with your Neon PostgreSQL URL (`postgresql://user:pass@host/dbname?sslmode=require`) and set a strong random `SECRET_KEY`.

Start the backend server:

```bash
uvicorn app.main:app --reload --port 8000
```

- API base URL: `http://localhost:8000`
- Interactive Swagger docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/api/health`

Database tables are created automatically on startup.

### 3. Frontend setup

Open a new terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure environment variables:

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Ensure `frontend/.env` contains:

```env
REACT_APP_API_URL=http://localhost:8000
```

Start the frontend dev server:

```bash
npm start
```

Open `http://localhost:3000` in your browser.

---

## API Overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/signup` | No | Register a new user and return JWT |
| `POST` | `/api/auth/login` | No | Authenticate and return JWT |
| `GET` | `/api/auth/me` | Yes | Get current logged-in user |
| `GET` | `/api/lists` | Yes | Get all lists for current user |
| `POST` | `/api/lists` | Yes | Create a new list |
| `GET` | `/api/lists/{list_id}` | Yes | Get a single list with items |
| `PATCH` | `/api/lists/{list_id}` | Yes | Rename a list |
| `DELETE` | `/api/lists/{list_id}` | Yes | Delete a list and its items |
| `POST` | `/api/lists/{list_id}/items` | Yes | Add an item to a list |
| `PATCH` | `/api/lists/{list_id}/items/{item_id}` | Yes | Edit item text and/or toggle done |
| `DELETE` | `/api/lists/{list_id}/items/{item_id}` | Yes | Delete an item |

Authenticated endpoints expect the header:

```http
Authorization: Bearer <access_token>
```

---

## Test Account

Use the following pre-seeded account to test immediately:

- **Email:** `judge@example.com`
- **Password:** `password123`
- **Seeded data:** At least one list containing both open and completed items.

*(Update with your final credentials before submitting, or create a fresh account directly via the Sign up page.)*

---

## Deployment Notes

1. **Database:** Use a managed PostgreSQL database (e.g., Neon) in production. Ensure `psycopg[binary]` or `psycopg2-binary` is included in `requirements.txt`.
2. **Backend (Render / Railway):**
   - Set environment variables: `DATABASE_URL`, `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`, and `FRONTEND_URL` (your deployed frontend HTTPS URL).
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. **Frontend (Vercel ):**
   - Set environment variable: `REACT_APP_API_URL` = your deployed backend HTTPS URL.
   - Build command: `npm run build`
   - Output directory: `build`
4. **HTTPS:** Both platforms provide HTTPS automatically.

---

## Known Issues / Notes

- Local development supports SQLite, while production uses Neon PostgreSQL so data persists across restarts and redeploys.
- Free-tier backend hosting (e.g., Render) may spin down after 15 minutes of inactivity; the first request after idle may take ~30 seconds to wake up.
- If `passlib` raises a bcrypt version warning/error, ensure `bcrypt==4.0.1` is installed.
- `window.confirm()` / `window.prompt()` are used for list confirmation/creation; works across browsers and satisfies core requirements.
- Backend API can be verified manually via `/docs`.
