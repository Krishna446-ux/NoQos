# System X – Executive Summary

System X is a small inventory management web app for three physical zones (North, Central, South). It uses a React frontend and an Express API. Inventory data is stored in MySQL (relational tables: `branches`, `products`, `inventory`) and reads use simple Redis cache-aside caching.

**What works (verified):**
- View branches and branch inventory in the UI/API.
- Batch quantity updates with parameterized SQL and a MySQL transaction (rolls back on invalid product/foreign-key error).
- Redis cache-aside with TTL (`CACHE_TTL`, default 60s): first read is a cache MISS (reads DB, stores in Redis), next read is a HIT (returns cached data). Cache is invalidated (`del`) after a successful batch update.
- Basic timing logs using `performance.now()` for cache/DB operations (example local run: cache miss DB read ~29 ms, subsequent request served as cache HIT).

**Testing (actual):** `npm test` passes (1 suite, 6 tests) using Jest + Supertest with simple fake MySQL/cache objects (no real DB/Redis needed). `npm run build` succeeds. The app was also run locally against real MySQL and Redis and the cache miss/hit + update invalidation flow was confirmed.
