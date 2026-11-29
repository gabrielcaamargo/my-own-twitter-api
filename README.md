<p align="center">
  <img src=".github/banner.png" alt="My Own Twitter API banner" width="100%" />
</p>

# My Own Twitter — API

A Twitter-like backend built as a learning project, not a product.

The goal is depth in the parts of backend engineering that only show up under load: databases, caching, queues, background jobs and the algorithms behind a social feed. The features are kept to the minimum that teaches something about scale: posts, follows, a home timeline, likes and notifications. DMs, media uploads, search and deep reply threads are left out on purpose.

## No AI

The application code in this repository is written by hand. No AI tools generate, complete or refactor it. The point of the project is to learn, and that only works if I do the work.

The exceptions are documentation and tests. AI writes docs such as this README, and the test suites with their setup. When a test exposes a bug, AI may fix it only when I explicitly ask for that specific fix — the first was the signup error handling that swallowed `409 Conflict`.

## Approach

Every phase follows the same loop: build the naive version, break it with load, fix it, write down the numbers.

Starting with scale from day one means guessing at problems instead of measuring them. So the first version is honestly naive — offset pagination, no cache, no queue. Then it gets seeded with millions of rows and a skewed follower graph, measured with k6 and `EXPLAIN ANALYZE`, and fixed one piece at a time. Every change has a recorded before and after.

## Roadmap

1. **Baseline** — schema (users, posts, follows, likes), auth, post and follow endpoints, a naive pull-based home timeline.
2. **Seed and measure** — 1M users, 10M posts, a few huge accounts. k6 scenarios for timeline, posting and likes. p50 / p95 / p99, throughput and error rate.
3. **Database in depth** — indexes shaped by real queries, keyset pagination, transactions and isolation levels, time partitioning for posts, a read replica and replication lag.
4. **Cache** — cache-aside for profiles, timelines in Redis sorted sets, stampedes, stale data and invalidation.
5. **Queues and background jobs** — fan-out on write with BullMQ, batched like counters, notifications with retries, idempotency and a dead letter queue.
6. **The celebrity problem** — fan-out on read vs. on write vs. hybrid, benchmarked, with a measured threshold.
7. **Algorithms** — Snowflake IDs, token bucket rate limiting, trending topics, a time-decayed "For You" ranking, Bloom filters for already-seen posts.

## Stack

- NestJS + TypeScript
- PostgreSQL with Drizzle for schema, migrations and simple CRUD; raw SQL for hot paths
- Redis and BullMQ in later phases
- Docker Compose, k6 for load tests

The frontend lives in a separate repository and stays deliberately minimal.

## Running locally

```bash
yarn install
docker compose up -d
yarn start:dev
```

## Tests

```bash
yarn test       # unit tests, no database needed
yarn test:cov   # unit tests with coverage report in ./coverage
yarn test:e2e   # HTTP + repository tests against a real Postgres
```

### Unit tests

Live next to the code as `*.spec.ts` under `src/`. Dependencies are mocked, so they run in under a second.

- `domain/user/user.adapter.spec.ts` — mapping rows to users and stripping the password.
- `modules/auth/dto/create-user.dto.spec.ts` — every validation rule on the signup body.
- `modules/auth/auth.service.spec.ts` — signup flow with a mocked `UsersRepository`: uniqueness check, bcrypt hashing, public response.
- `modules/auth/auth.controller.spec.ts` — the controller delegates to the service.

### E2E tests

Live in `test/` as `*.e2e-spec.ts` and need the Postgres container running (`docker compose up -d`).

- `auth.e2e-spec.ts` — boots the full `AppModule` with the same `ValidationPipe` as `main.ts` and calls `POST /auth/signup`.
- `drizzle-users.repository.e2e-spec.ts` — runs `DrizzleUsersRepository` against real tables, including the unique constraints.

They never touch the development database. Before the run, `test/setup/global-setup.ts` creates a separate `<db>_test` database if it does not exist and applies the Drizzle migrations to it; every test then starts from truncated tables. The URL comes from `TEST_DATABASE_URL`, or `DATABASE_URL` with `_test` appended to the database name, and the run refuses to start if the name does not end in `_test`. Files run one at a time because they share that database.

### Pinning known bugs

When a bug is found but not fixed yet, write the test for the correct behaviour with `it.failing`. It passes while the bug exists and fails once the bug is fixed, which is the reminder to change it to a plain `it`.

### Jest and ESM packages

`@nestjs/config` and `drizzle-orm` ship as ES modules only. Node 22 can `require()` them, but Jest's module loader cannot before Node 24.9, so both Jest configs let `ts-jest` compile those two packages to CommonJS (`transformIgnorePatterns`). Imports like `src/...` are resolved through `moduleNameMapper`.
