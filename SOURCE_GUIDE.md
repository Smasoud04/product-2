# Bailey Auto Repair CRM source code

This archive includes the React frontend, TypeScript APIs, SQLite/D1 database schema and migrations, estimate calculator, tests, and dependency lockfile.

Open the Bailey_Auto_Repair folder in Visual Studio Code.

Main files:
- app/crm-app.tsx: customer, vehicle, repair-order, and follow-up interface
- app/api/crm/route.ts: record APIs and validation
- app/estimates/: repair estimate library interface
- app/api/estimates/route.ts: saved estimates and shop hourly rate API
- components/estimate-costs.tsx: parts and labor editor
- lib/estimates.ts: estimate calculation and validation
- db/schema.ts: database tables
- drizzle/: database migrations
- app/chatgpt-auth.ts: Sites authentication integration

Development prerequisites: Node.js 22.13 or later and pnpm 11.25.0 (see package.json).
Install dependencies with `pnpm install --frozen-lockfile`.
The project provides `pnpm dev` and `pnpm build` scripts.

The app was built for Sites and Cloudflare Workers with a D1 binding named DB. Durable records require that binding and applied migrations. Authentication relies on trusted Sites request headers; hosting elsewhere requires an equivalent verified authentication layer. Customer data and access credentials are not included in this source export.

The archive contains the latest locally recovered source revision, including the vehicle repair estimate library. Source contents do not by themselves confirm which revision is currently deployed.
