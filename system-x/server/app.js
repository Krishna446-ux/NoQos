const express = require('express');
const { performance } = require('node:perf_hooks');
const { parseBranchId, parseUpdates } = require('./validation');
const { getBranches, getInventory, updateInventory } = require('./db');

function createApp(pool, cache, options = {}) {
  const app = express();
  const ttl = Number(process.env.CACHE_TTL || 60);

  app.use(express.json());
  if (options.staticDir) {
    app.use(express.static(options.staticDir));
  }

  function cacheKey(branchId) {
    return 'inventory:branch:' + branchId;
  }

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/branches', async (req, res) => {
    try {
      const branches = await getBranches(pool);
      res.json(branches);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/api/branches/:id/inventory', async (req, res) => {
    const branchId = parseBranchId(req.params.id);
    if (!branchId) {
      return res.status(400).json({ error: 'Invalid branch ID' });
    }

    const key = cacheKey(branchId);

    try {
      // 1) Try cache first (cache-aside)
      const cacheStart = performance.now();
      let cached = null;
      try {
        cached = await cache.get(key);
      } catch (err) {
        console.log('Cache read error:', err.message);
      }
      const cacheMs = performance.now() - cacheStart;

      if (cached) {
        console.log(`Cache HIT branch ${branchId} (${cacheMs.toFixed(2)} ms)`);
        res.set('X-Cache', 'HIT');
        return res.json(JSON.parse(cached));
      }

      console.log(`Cache MISS branch ${branchId} (${cacheMs.toFixed(2)} ms)`);

      // 2) Cache miss: read from MySQL
      const dbStart = performance.now();
      const items = await getInventory(pool, branchId);
      const dbMs = performance.now() - dbStart;
      console.log(`DB read branch ${branchId} (${dbMs.toFixed(2)} ms)`);

      if (items === null) {
        return res.status(404).json({ error: 'Branch not found' });
      }

      // 3) Save to cache with TTL
      try {
        await cache.set(key, JSON.stringify(items), { EX: ttl });
      } catch (err) {
        console.log('Cache write error:', err.message);
      }

      res.set('X-Cache', 'MISS');
      res.json(items);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post('/api/branches/:id/inventory/batch', async (req, res) => {
    const branchId = parseBranchId(req.params.id);
    if (!branchId) {
      return res.status(400).json({ error: 'Invalid branch ID' });
    }

    const parsed = parseUpdates(req.body);
    if (parsed.error) {
      return res.status(400).json({ error: parsed.error });
    }

    try {
      const dbStart = performance.now();
      const result = await updateInventory(pool, branchId, parsed.updates);
      const dbMs = performance.now() - dbStart;
      console.log(`DB update branch ${branchId} (${dbMs.toFixed(2)} ms)`);

      if (result.error) {
        const status = result.error === 'Branch not found' ? 404 : 404;
        return res.status(status).json({ error: result.error });
      }

      // Invalidate cache after a successful database update.
      await cache.del(cacheKey(branchId));
      res.json({ message: 'Inventory updated', updated: result.updated });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  return app;
}

module.exports = { createApp };
