# MiniBank

A local TypeScript banking prototype for studying account workflows, loan schedules, deposit calculations and tenant-aware data models. Use fictional data only.

| Component | Implementation |
| --- | --- |
| Web interface | React and Vite, served by Nginx |
| API | Node.js, TypeScript and JWT |
| Storage | MariaDB 10.11, 37 table definitions and a migration |

## Run locally

Use Node.js 22 or later and Docker Compose v2. From the repository root run

~~~sh
node setup.mjs
docker compose up --build -d
# Once the API is healthy, initialize the empty demo once
docker compose exec backend node dist/scripts/seed.js
~~~

Open [the interface](http://localhost:8080) and [API health](http://localhost:5000/health). The setup command generates fresh local keys once and refuses to overwrite an existing file. MariaDB runs inside the Compose network. Initialization scripts run only for a new database volume.

## Development checks

~~~sh
cd backend
npm ci
npm run build
npm test
cd ../frontend
npm ci
npm run build
~~~

## Scope

The schema contains no exported records or shared demo logins. End-to-end account setup, database migrations, tenant isolation and transaction integrity need integration testing before deployment. The unit runner exercises helpers and financial calculations. Never connect this demo to live accounts.

## Integration test

Use only the disposable Compose lab. Seed it once as described above, then set LAB_STAFF_PASSWORD in your current process environment to the generated demo password. From the backend directory run

~~~sh
node test/integration.mjs
~~~

The script creates a synthetic customer. It checks duplicate rejection, staff and customer sign-in, session fields, dashboard routes, report permissions and a PDF statement. Use a fresh disposable database for each run. Never commit generated passwords or database files.
