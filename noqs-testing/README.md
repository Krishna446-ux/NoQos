# NoQs - Redis Caching

This project uses Redis to cache merchant menus and reduce repeated MySQL queries.

## Setup

Install dependencies using `npm install`. Configure the MySQL connection in `.env` and make sure MySQL and Redis are running.

Start the server using `node src/server.js`.

## Endpoints

- `GET /api/menu?merchant_id=1` - checks Redis first. On a cache miss, fetches the menu from MySQL and caches it for 60 seconds.
- `PUT /api/menu?merchant_id=1&item_id=1&price=129` - updates the price in MySQL and deletes the merchant's cached menu.

## Performance results

Measured using `performance.now()` for the same merchant. The cache was cleared and the server restarted before the first request.

| Request | Redis lookup (ms) | Total latency (ms) |
| --- | ---: | ---: |
| Cache miss | 12.07 | 400.92 |
| Hit 1 | 2.13 | 6.03 |
| Hit 2 | 3.10 | 9.17 |
| Hit 3 | 1.58 | 2.68 |
| Hit 4 | 2.27 | 4.16 |
| Hit 5 | 1.76 | 5.10 |
| Hit 6 | 2.96 | 6.34 |
| Average hit | 2.30 | 5.58 |

The database query on the initial miss took 354.11 ms. Average cached request latency was 98.61% lower than the initial miss. Since the server was restarted, connection startup may have affected the first request. This is not a steady-state load test.

## Testing

- Repeated GET requests returned cache hits.
- Updated an item's price from 119 to 129 using PUT. The next GET was a cache miss and returned the updated price. Reset the price afterward.
- Checked the Redis TTL after caching the menu. After 61 seconds the key no longer existed, and the next GET fetched the menu from MySQL again.
