# EchoNQ Frontend

Premium SaaS console for the AI Discoverability Infrastructure backend.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- TanStack Query
- React Hook Form + Zod
- Zustand
- Axios API client
- Recharts
- lucide-react
- next-themes
- sonner

## Setup

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

## Environment

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_DEMO_MODE=false
```

`NEXT_PUBLIC_DEMO_MODE=true` enables isolated frontend demo fallbacks in `features/demo/demo-data.ts`. Production API calls remain in `lib/api/*`.

## API Integration

The frontend prefers verified backend BFF routes:

- `/api/v1/bff/projects/{project_id}/dashboard`
- `/api/v1/bff/projects/{project_id}/visibility-page`
- `/api/v1/bff/projects/{project_id}/trust-page`
- `/api/v1/bff/projects/{project_id}/reputation-page`
- `/api/v1/bff/projects/{project_id}/recommendations-page`
- `/api/v1/bff/projects/{project_id}/operations-page`
- `/api/v1/admin/bff/dashboard`

Direct feature endpoints are used where BFF coverage is missing, such as hallucinations, citations, crawler events, agent profiles, knowledge facts, competitive dashboards, reports, jobs, and admin tables.

## Quality Commands

```bash
npm run lint
npm run typecheck
npm run build
npm audit --audit-level=moderate
```
