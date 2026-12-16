# NoQs — Endpoint Test Results

**Testing tools:** Jest and Supertest  
**Execution command:** `npm test`  
**Overall result:** Passed (as reported after local execution).

| Endpoint | Scenario | Expected status | Expected response | Result |
|---|---|---:|---|---|
| GET /health | Health check | 200 | `{"status":"ok"}` | Pass |
| POST /api/tax | Valid calculation | 200 | `{"total":1180}` | Pass |
| POST /api/tax | Invalid amount | 400 | Amount cannot be negative | Pass |
| POST /api/tax | Missing tax rate | 400 | Tax must be a finite number | Pass |
| POST /api/discount | Valid discount | 200 | `{"total":80}` | Pass |
| POST /api/discount | Invalid discount | 400 | Invalid discount rate | Pass |
| POST /api/split | Valid split | 200 | `{"shares":[33.34,33.33,33.33]}` | Pass |
| POST /api/split | Invalid participants | 400 | Invalid number of people | Pass |
| GET /unknown | Unknown route | 404 | Not found | Pass |
| GET /api/orders/1 | Existing order | 200 | `{"id":1,"amount":1000}` | Pass |
| GET /api/orders/1 | Missing order | 404 | Order not found | Pass |
| GET /api/orders/1 | Database failure | 500 | Internal server error | Pass |


