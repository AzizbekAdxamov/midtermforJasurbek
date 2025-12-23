# Midterm 1 Project — Data Insights App (Chat with Data)

A business-focused data insights application that lets users ask questions about customer performance and receive aggregated insights. The backend enforces safe, read-only queries and logs all operations. The frontend provides a clean executive dashboard for answers, charts, and support escalation.

## Features
- **Safe data access** via function-call-style tools (metadata, aggregates, charts, support tickets).
- **Fake dataset (600 rows)** generated with Faker and stored in SQLite.
- **Business-ready responses**: summaries, KPIs, tables, and charts.
- **Support escalation**: create a support ticket on demand.
- **Structured logging** for every major operation.

## Tech Stack
- **Backend**: Node.js + Express
- **Frontend**: Next.js
- **Database**: SQLite (seeded with Faker)

## Setup Instructions
1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Start the backend:
   ```bash
   npm run dev:backend
   ```
3. Start the frontend (new terminal):
   ```bash
   npm run dev:frontend
   ```
4. Open the app at `http://localhost:3000`.

## Architecture Overview
```
frontend/          # Next.js UI
backend/           # Express API + agent logic
  ├─ db.js         # SQLite setup + faker seed
  ├─ tools.js      # Function-call tools (metadata, query, chart, ticket)
  ├─ agent.js      # Business logic routing to tools
  └─ index.js      # API routes
```

## Workflow (Step-by-step)
1. **App start**: backend initializes SQLite and seeds 600 fake customers using Faker.
2. **User query**: user submits a question in the Next.js UI.
3. **Function calls**: the agent invokes tool functions (`getMetadata`, `queryDatabase`, `generateChartData`, optionally `createSupportTicket`).
4. **Data processing**: only aggregated or sampled results are returned (no raw dataset exposure).
5. **Final response**: UI renders summary, tables, and charts.
6. **Optional ticket**: if the user requests a ticket, the support tool writes `backend/support-tickets.json`.

## API Endpoints
- `GET /api/metadata` — dataset counts by industry/region
- `GET /api/query?type=avgRevenue|revenueByRegion|topIndustries|signupsByMonth|sampleCustomers`
- `POST /api/chat` — business insights response

## Screenshots
![Data Insights Dashboard](docs/app-screenshot.svg)

## Notes
- The database is read-only from the API layer; destructive SQL operations are not exposed.
- Logs are structured JSON for easy ingestion by observability tools.
