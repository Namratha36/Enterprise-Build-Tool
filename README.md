# GraphGST AI - Enterprise Compliance Platform

![GraphGST AI](https://img.shields.io/badge/Status-Live-success)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-blue)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791)

GraphGST AI is an enterprise-grade compliance, risk management, and autonomous reconciliation platform built for scale.

## 🚀 Live Demo
**[Launch GraphGST AI Platform](https://enterprise-build-tool-graphgst-ai-b.vercel.app/)**
*(Click "Login as Guest" to bypass authentication and view the interactive demo data).*

## 🌟 Key Features
- **Mission Control Dashboard**: Real-time view of ITC at risk, recoverable assets, and system health.
- **Autonomous Engine**: AI-driven timeline of reconciliation tasks and automated background operations.
- **Vendor Risk Profiling**: Instant flagging of high-risk vendors and non-compliant entities.
- **Knowledge Graph**: Advanced relational mapping of corporate entities and transactions.
- **Action Center & Approvals**: Human-in-the-loop review system for AI-proposed actions.

## 🏗️ Architecture & Tech Stack

### Frontend (`artifacts/graphgst-ai`)
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS & shadcn/ui (Radix Primitives)
- **Routing**: Wouter
- **Data Fetching**: TanStack React Query v5
- **Deployment**: Vercel

### Backend (`backend/`)
- **Framework**: FastAPI (Python)
- **ORM**: SQLAlchemy 2.0 (Async)
- **Database Driver**: `asyncpg`
- **API Spec**: OpenAPI / Swagger
- **Deployment**: Render (Docker containerized)

### Database
- **Engine**: PostgreSQL
- **Hosting**: Supabase
- **Connection Pooling**: PgBouncer (Session Mode on Port 5432)

---

## 🛠️ Local Development Guide

### 1. Database Setup
You will need a PostgreSQL database. 
1. Create a new `.env` file in the `backend/` directory.
2. Add your database connection string:
   ```env
   DATABASE_URL="postgresql://username:password@host:port/dbname"
   ```

### 2. Run the Backend
```bash
cd backend
# Install dependencies
pip install -r requirements.txt
# Run the FastAPI server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
The API documentation will be available at `http://localhost:8000/docs`.

### 3. Run the Frontend
Open a new terminal window:
```bash
cd artifacts/graphgst-ai
# Install dependencies
pnpm install
# Start the Vite development server
pnpm run dev
```
The frontend will be available at `http://localhost:5173`.

---

*This repository was generated and maintained via Enterprise-Build-Tool.*
