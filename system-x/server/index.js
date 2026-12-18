const path = require('node:path');
const mysql = require('mysql2/promise');
const { createClient } = require('redis');
const { createApp } = require('./app');

async function main() {
  // MySQL connection pool (uses values from .env)
  const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'system_x',
    connectionLimit: 10
  });

  // Redis client for simple cache-aside
  const redis = createClient({
    url: process.env.REDIS_URL || 'redis://127.0.0.1:6379'
  });
  redis.on('error', (error) => console.error('Redis error:', error.message));

  await redis.connect();
  console.log('Connected to Redis');

  // Quick MySQL check
  await pool.execute('SELECT 1');
  console.log('Connected to MySQL');

  const app = createApp(pool, redis, {
    staticDir: path.join(__dirname, '../client/dist')
  });

  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  const server = app.listen(port, host, () => {
    console.log(`System X running on http://${host}:${port}`);
  });

  // Close connections when the server stops
  process.on('SIGINT', async () => {
    server.close();
    await redis.quit();
    await pool.end();
  });
}

main().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
