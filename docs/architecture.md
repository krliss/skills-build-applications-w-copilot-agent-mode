# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Build focused React routes for activities, teams, leaderboard, and workouts; use `src/api/client.ts` for every fetch and render accessible loading, empty, success, and error states.
- Logic tier decision: Keep Express route handlers thin and put validation, aggregation, and recommendation behavior in explicit TypeScript service functions under `backend/src/services`.
- Data tier decision: Enforce required fields and relationships in Mongoose schemas, use the shared database configuration, and seed stable demo records with upserts without clearing unrelated data.
- Activity tracking approach: Validate `userId` and `teamId` before casting, verify that both records exist, derive points from the activity type and submitted minutes, and set `occurredAt` when a valid activity is created.
- Team management approach: Reject missing team names with `400`, default members to an empty array, and preserve submitted names and mascots in both create and list responses.
- Leaderboard approach: Aggregate activity points by team, sort descending, and return `teamName`, `totalPoints`, and a one-based `rank`.
- Workout suggestions approach: Decode and match `:userEmail`, return `404` for an unknown user, choose seeded workouts matching the user's goal or recent activity focus, and include a reason tied to that evidence.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - First failure meaning: Mongoose required-field validation or seed behavior is incomplete.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - First failure meaning: an API route, service, reference validation, response contract, or aggregation is incomplete.
- Frontend command: `npm test --prefix octofit-tracker/frontend -- --run`
  - First failure meaning: a route, shared API client, response rendering, or loading/empty/error state is incomplete.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Failure meaning: backend TypeScript types or imports do not compile.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Failure meaning: frontend TypeScript types or Vite assets do not compile.
