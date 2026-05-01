# AI Threat Detection System

Realtime SOC-style threat monitoring dashboard with viewer/admin collaboration workflow.

## What Is Improved

- Security hardening: env-based secrets, login rate-limit, request validation, safer logs
- Role workflow: viewer can escalate for review, admin can triage/resolve/block
- Realtime sync: status and blocklist updates stream to connected clients
- Operations: health endpoint, API-level request logs, deployment-ready env templates
- Performance: indexed threat collection + paginated/filterable threat API

## Run Locally

### 1) Backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

### 2) Frontend

```bash
cd ..
npm install
copy .env.example .env
npm run dev
```

## Key API Endpoints

- `POST /api/auth/login`
- `GET /api/threats?page=1&limit=100&status=investigating`
- `POST /api/threats`
- `PATCH /api/threats/:id/status`
- `POST /api/threats/block`
- `GET /api/threats/blacklist`
- `GET /api/health`

## Next Recommended Enhancements

- Add automated API tests (`supertest`) for auth + permissions + workflow transitions
- Add alert notifications channel (email/Slack/webhook)
- Add incident assignment (`assignedTo`, `slaDueAt`) and MTTR dashboard cards
- Move inline styles to reusable design tokens/components
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
