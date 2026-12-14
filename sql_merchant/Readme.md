# NoQs Digital SQL Assignment

This assignment uses MySQL to design a merchant database, calculate total billing for active orders and improve query performance using indexing.

## Database Schema

The database contains three tables:

- merchants
- branches
- orders

A merchant can have multiple branches, and a branch can have multiple orders. Primary and foreign keys are used to maintain these relationships. The schema follows 3NF.

## Analytics

INNER JOIN, WHERE and GROUP BY are used to calculate the total billing amount and transaction count for each merchant, considering only active orders.

## Indexing and Performance

I created a composite index on `orders(branch_id, order_status)` and used `EXPLAIN ANALYZE` to compare query performance before and after indexing.

The queries were tested on 100,005 orders (Generated Using AI)

| Query | Before | After |
| --- | --- | --- |
| Filtering active orders | 57.1 ms | 11.8 ms |
| Billing aggregation | 79.4 ms | 61.6 ms |

The filtering query used the composite index and showed a 79.3% reduction in execution time. The aggregation query still used a full table scan after indexing. These timings are from single runs.

