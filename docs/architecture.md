# TradePilot AI Foundation Notes

## Design Principles

- Treat the platform as research infrastructure, not an auto-trading promise engine.
- Keep UI and API boundaries explicit so data pipelines, scoring services, and simulations can evolve independently.
- Preserve explainability by default through typed schemas, modular services, and predictable route surfaces.
- Prepare for realtime and background workloads early without coupling the first foundation step to any one provider.

## Web App Boundaries

- `app`: application bootstrap, router, runtime configuration, and global state.
- `components`: reusable UI primitives and feature-agnostic presentation building blocks.
- `pages`: route-level views for each major product area.
- `lib`: lightweight helpers that should stay framework-agnostic where possible.

## API Boundaries

- `api/routes`: transport layer only; request handling and response shaping.
- `core`: settings, startup concerns, and logging.
- `db`: engine, session, and cache client lifecycle.
- `models`: SQLAlchemy declarative model definitions.
- `schemas`: Pydantic request and response contracts.
- `services`: orchestration and domain-facing application services.
- `workers`: background job registry and task entry points.
- `utils`: small reusable helpers with no business ownership.

## Shared Packages

- `@tradepilot/shared`: frontend-consumable metadata and navigation contracts.
- `@tradepilot/config`: workspace-level configuration assets such as Tailwind and TypeScript defaults.

## Step 2 Direction

- Introduce authentication and protected API boundaries.
- Add Alembic migrations and the first persisted domain entities.
- Connect market data and news ingestion providers behind service adapters.
- Add websocket message contracts and event fan-out patterns.
- Start automated tests around routing, configuration, and shell rendering.
