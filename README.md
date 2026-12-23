
# Prowider

### Lead Generation & Automatic Distribution System

A full-stack platform that routes customer enquiries to eligible service providers with persistent rotation, monthly quotas and a live dashboard.

**Next.js** · **React** · **PostgreSQL** · **Neon** · **Node.js**

[Overview](#overview) · [Features](#features) · [Architecture](#architecture) · [Getting started](#getting-started) · [API guide](docs/API.md)

</div>

---

## Overview

Prowider turns a customer enquiry into a coordinated distribution workflow. Each service has mandatory and rotating providers. The allocation engine checks availability, records assignments and tracks monthly usage in PostgreSQL.

The provider dashboard presents assignments and quota balances in one place. A testing workspace makes allocation scenarios easy to explore.

## Features

| Area | Capabilities |
| --- | --- |
| Customer enquiries | Service request form, input validation and duplicate mobile/service detection |
| Allocation engine | Mandatory providers, persistent rotation and exactly three assignments when eligible |
| Quota management | Monthly usage tracking and pending reasons when allocation cannot proceed |
| Provider dashboard | Lead lists, search, service filters, pagination and automatic refresh every 3 seconds |
| Data consistency | Transactional assignment, database constraints and serialized allocation |
| Notifications | Persistent outbox, simulated delivery attempts and retry tracking |
| Subscriptions | Pending payment requests and local success/failure simulation with subscription activation |
| Test workspace | Single, 10-request and 20-request lead generation, quota summaries and local command controls |

## Architecture

~~~mermaid
flowchart TD
    A[Customer enquiry form] --> B[POST /api/leads]
    B --> C[(PostgreSQL)]
    B --> D[Allocation engine]
    D --> C
    D --> E[Notification outbox]
    E --> C
    F[Provider dashboard] --> G[GET /api/dashboard]
    G --> C
    H[Test tools] --> B
    H --> C
    I[POST /api/subscribe] --> C
    J[Local payment simulator] --> C
~~~

### Allocation rules

| Service | Mandatory providers | Rotating candidates |
| --- | --- | --- |
| Service 1 | Provider 1 | Providers 2, 3, 4 |
| Service 2 | Provider 5 | Providers 6, 7, 8 |
| Service 3 | Providers 1, 4 | Providers 2, 3, 5, 6, 7, 8 |

The engine uses the saved rotation position and current monthly usage to select eligible providers. A transaction commits assignments, quota usage, rotation state and notification jobs together. Leads that cannot be allocated remain pending with a reason.

## Getting started

### Prerequisites

- Node.js 20.9 or later
- npm
- PostgreSQL, including a Neon database with the base tables and seed data

### Installation

~~~powershell
npm ci
~~~

Create a local `.env.local` file containing your database connection setting.

~~~dotenv
DATABASE_URL=<your-postgresql-connection-string>
~~~

Prepare the base tables and seed three services, eight providers, allocation rules and rotation state. Then apply the SQL files in `database/migrations` in filename order to that database.

Start the development server.

~~~powershell
npm run dev
~~~

### Explore the app

| Page | Local URL |
| --- | --- |
| Customer enquiry | [Request a service](http://localhost:3000/request-service) |
| Provider dashboard | [Dashboard](http://localhost:3000/dashboard) |
| Test workspace | [Test tools](http://localhost:3000/test-tools) |

## Testing

The test workspace can submit one, ten or twenty enquiries. It also displays current quotas and pending allocations. Use a separate test database for load tests because generated enquiries consume quota.

Run the payment simulation unit tests and production build.

~~~powershell
node --test tests/payment-simulation.test.mjs
npm run build
~~~

### Local simulations

Process notification jobs and simulate a delivery failure.

~~~powershell
node --env-file=.env.local scripts/process-notifications.mjs --fail-once
~~~

Retry due jobs after the retry delay.

~~~powershell
node --env-file=.env.local scripts/process-notifications.mjs
~~~

Simulate an outcome for an existing pending payment. Replace `PAYMENT_ID` with its numeric ID.

~~~powershell
node --env-file=.env.local scripts/simulate-payment.mjs PAYMENT_ID SUCCEEDED
~~~

Use `FAILED` for a failed outcome. Successful simulation activates the subscription and resets current monthly usage. Notification and payment operations are local simulations.

## API reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/leads` | Submit and allocate an enquiry |
| GET | `/api/dashboard` | Retrieve provider assignments and quota balances |
| POST | `/api/subscribe` | Create a pending payment request |
| GET | `/api/health` | Retrieve the provider count |

See the [API guide](docs/API.md) for request and response examples.

## Project structure

~~~text
app/
  api/                 Route handlers
  request-service/     Customer enquiry form
  dashboard/           Provider dashboard
  test-tools/          Test workspace
lib/                   Allocation and simulation logic
database/migrations/   SQL migrations
scripts/               Local processing commands
tests/                 Unit tests
docs/                  API reference
~~~

## Production build

~~~powershell
npm run build
npm run start
~~~
