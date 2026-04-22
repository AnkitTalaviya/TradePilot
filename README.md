# TradePilot AI

TradePilot AI is a modular trading intelligence platform for market research, signal exploration, and paper-trading workflows. The repository provides a production-oriented full-stack baseline with clear architecture boundaries, typed contracts, and developer-friendly tooling.

## What the Project Does

- Serves market, news, scanner, and opportunity endpoints through a FastAPI backend.
- Exposes a responsive trading dashboard web app built with React and Vite.
- Uses shared package modules for cross-app metadata and navigation consistency.
- Includes API and data-layer scaffolding for PostgreSQL, Redis, and realtime extensions.

## Architecture Overview

- `apps/web`: React + Vite + TypeScript frontend with Tailwind CSS, Zustand, React Router, and a responsive trading-dashboard shell.
- `apps/api`: FastAPI backend with versioned routing, environment-based settings, SQLAlchemy async database scaffolding, Redis connectivity scaffolding, and realtime/WebSocket placeholders.
- `packages/shared`: Frontend-safe shared metadata and navigation definitions.
- `packages/config`: Reusable TypeScript and Tailwind configuration primitives for workspace consistency.
- `docs`: Reference material for architecture and project conventions.

## Technology Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Zustand, React Router
- Backend: FastAPI, Pydantic, SQLAlchemy (async), Uvicorn
- Data and infra: PostgreSQL, Redis
- Tooling: npm workspaces, Python virtual environments, ESLint, Type checking

## Monorepo Structure

```text
trade-pilot/
|-- apps/
|   |-- api/
|   |   |-- app/
|   |   |   |-- api/
|   |   |   |   |-- routes/
|   |   |   |   |-- router.py
|   |   |   |-- core/
|   |   |   |-- db/
|   |   |   |-- models/
|   |   |   |-- schemas/
|   |   |   |-- services/
|   |   |   |-- utils/
|   |   |   |-- workers/
|   |   |   |-- main.py
|   |   |-- .env.example
|   |   |-- pyproject.toml
|   |-- web/
|   |   |-- src/
|   |   |   |-- app/
|   |   |   |-- components/
|   |   |   |-- lib/
|   |   |   |-- pages/
|   |   |   |-- main.tsx
|   |   |-- .env.example
|   |   |-- package.json
|   |   |-- tailwind.config.ts
|   |   |-- vite.config.ts
|-- docs/
|   |-- architecture.md
|-- packages/
|   |-- config/
|   |   |-- package.json
|   |   |-- tailwind-preset.ts
|   |   |-- tsconfig.base.json
|   |-- shared/
|   |   |-- package.json
|   |   |-- src/
|-- .editorconfig
|-- .gitignore
|-- package.json
```

## Prerequisites

- Node.js 20+
- npm 10+
- Python 3.11+
- PostgreSQL 15+
- Redis 7+

## Setup

### 1. Install frontend workspace dependencies

```powershell
npm install
```

### 2. Create and activate a Python virtual environment

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e .\apps\api[dev]
```

### 3. Copy environment templates

```powershell
Copy-Item .\apps\web\.env.example .\apps\web\.env
Copy-Item .\apps\api\.env.example .\apps\api\.env
```

### 4. Run the platform locally

Run both services in separate terminals:

```powershell
npm run dev:web
```

```powershell
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --app-dir apps/api --reload --host 0.0.0.0 --port 8000
```

Or, after the virtual environment is active, launch both from the repo root:

```powershell
npm run dev
```

## Useful Commands

```powershell
npm run build:web
npm run typecheck:web
npm run check:api
npm run lint:api
```
