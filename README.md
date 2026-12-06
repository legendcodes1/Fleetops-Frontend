# FleetOps Frontend

React and TypeScript frontend scaffold for the FleetOps enterprise asset and maintenance management platform.

## Current state

This repository currently contains the application outline only:

- React, TypeScript, Vite, and Tailwind CSS
- Feature-oriented source directories
- Placeholder navigation and routes
- TanStack Query provider
- Central environment/API configuration shell
- Initial domain types
- Vitest and Playwright tooling

It does not contain live CRUD, authentication, dashboards, chart data, or backend API calls.

## Frontend structure

```text
src/
├── app/
│   ├── layouts/
│   ├── providers/
│   └── router/
├── components/
│   └── ui/
├── features/
│   ├── analytics/
│   ├── assets/
│   ├── audit/
│   ├── auth/
│   ├── dashboard/
│   ├── maintenance/
│   ├── monitoring/
│   ├── settings/
│   ├── technicians/
│   ├── work-orders/
│   └── administration/
├── config/
├── lib/api/
├── types/
└── main.tsx
```

## Local setup

```powershell
npm install
npm run dev
```

To configure the API after it has been audited:

```powershell
Copy-Item .env.example .env.local
```

Set `VITE_API_BASE_URL` in `.env.local`. Do not place secrets in frontend environment variables.

## Commands

```text
npm run dev       Start the Vite development server
npm run build     Run TypeScript and production build
npm run lint      Run Oxlint
npm run test      Run unit/component tests
npm run test:e2e  Run Playwright tests
npm run preview   Preview the production build
```

## Next phase

Begin Phase 0 of the implementation specification:

1. Audit the ASP.NET Core controllers and DTO contracts.
2. Verify authentication and authorization behavior.
3. Verify asset routes, rowversion/ETag handling, and error responses.
4. Inventory supported work-order, technician, dashboard, and audit endpoints.
5. Produce an implementation plan before adding functionality.
