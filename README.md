<p align="center">
  <img src=".github/banner.png" alt="My Own Twitter API banner" width="100%" />
</p>

# My Own Twitter — API

A Twitter-like backend built as a learning project, not a product.

The goal is depth in the parts of backend engineering that only show up under load: databases, caching, queues, background jobs and the algorithms behind a social feed. The features are kept to the minimum that teaches something about scale: posts, follows, a home timeline, likes and notifications. DMs, media uploads, search and deep reply threads are left out on purpose.

## No AI

The code in this repository is written by hand. No AI tools generate, complete or refactor code here. The point of the project is to learn, and that only works if I do the work.

The only exception is documentation. AI generates docs such as this README, never code.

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
yarn test
yarn test:e2e
```
