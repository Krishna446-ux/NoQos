const request = require('supertest');
const { createApp } = require('../server/app');

// Simple fake cache (acts like Redis get/set/del)
function createFakeCache() {
  const store = new Map();
  return {
    store,
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async set(key, value) {
      store.set(key, value);
    },
    async del(key) {
      store.delete(key);
    }
  };
}

// Simple fake MySQL pool for tests (no real database needed)
function createFakePool() {
  const branches = [
    { id: 1, name: 'North Zone' },
    { id: 2, name: 'Central Zone' },
    { id: 3, name: 'South Zone' }
  ];
  const products = [
    { id: 1, sku: 'SX-101', name: 'Barcode scanner' },
    { id: 2, sku: 'SX-102', name: 'Thermal labels' }
  ];
  const inventory = [
    { branch_id: 1, product_id: 1, quantity: 42 },
    { branch_id: 1, product_id: 2, quantity: 175 }
  ];

  return {
    async execute(sql, params = []) {
      // GET /api/branches
      if (sql.includes('FROM branches ORDER BY id')) {
        return [branches];
      }

      // Check branch exists
      if (sql.includes('SELECT id FROM branches WHERE id = ?')) {
        const id = params[0];
        const found = branches.filter((b) => b.id === id);
        return [found];
      }

      // Read inventory for a branch
      if (sql.includes('FROM inventory i')) {
        const branchId = params[0];
        const rows = inventory
          .filter((row) => row.branch_id === branchId)
          .map((row) => {
            const product = products.find((p) => p.id === row.product_id);
            return {
              productId: product.id,
              sku: product.sku,
              name: product.name,
              quantity: row.quantity,
              updatedAt: '2026-01-01T00:00:00.000Z'
            };
          });
        return [rows];
      }

      throw new Error('Unexpected query: ' + sql);
    },

    async getConnection() {
      return {
        async beginTransaction() {},
        async commit() {},
        async rollback() {},
        async release() {},
        async execute(sql, params = []) {
          // Check branch exists
          if (sql.includes('SELECT id FROM branches WHERE id = ?')) {
            const id = params[0];
            return [branches.filter((b) => b.id === id)];
          }

          // Insert/update inventory
          if (sql.includes('INSERT INTO inventory')) {
            const [branchId, productId, quantity] = params;
            const productExists = products.some((p) => p.id === productId);
            if (!productExists) {
              const err = new Error('FK error');
              err.code = 'ER_NO_REFERENCED_ROW_2';
              throw err;
            }
            const row = inventory.find((r) => r.branch_id === branchId && r.product_id === productId);
            if (row) {
              row.quantity = quantity;
            } else {
              inventory.push({ branch_id: branchId, product_id: productId, quantity });
            }
            return [{ affectedRows: 1 }];
          }

          throw new Error('Unexpected query: ' + sql);
        }
      };
    }
  };
}

describe('System X API (simple tests)', () => {
  let app;
  let cache;
  let pool;

  beforeEach(() => {
    cache = createFakeCache();
    pool = createFakePool();
    app = createApp(pool, cache);
  });

  test('GET /api/branches returns the three branches', async () => {
    const response = await request(app).get('/api/branches');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(3);
    expect(response.body[0].name).toBe('North Zone');
  });

  test('GET /api/branches/:id/inventory returns inventory (cache miss then hit)', async () => {
    const first = await request(app).get('/api/branches/1/inventory');
    expect(first.status).toBe(200);
    expect(first.headers['x-cache']).toBe('MISS');
    expect(first.body).toHaveLength(2);
    expect(first.body[0]).toHaveProperty('sku');

    // Second request should come from cache
    const second = await request(app).get('/api/branches/1/inventory');
    expect(second.status).toBe(200);
    expect(second.headers['x-cache']).toBe('HIT');
    expect(second.body).toHaveLength(2);
  });

  test('GET /api/branches/:id/inventory returns 400 for invalid branch ID', async () => {
    const response = await request(app).get('/api/branches/abc/inventory');

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Invalid branch ID');
  });

  test('POST /api/branches/:id/inventory/batch updates inventory and invalidates cache', async () => {
    // Prime the cache first
    await request(app).get('/api/branches/1/inventory');
    expect(cache.store.size).toBe(1);

    const response = await request(app)
      .post('/api/branches/1/inventory/batch')
      .send({ updates: [{ productId: 1, quantity: 99 }] });

    expect(response.status).toBe(200);
    expect(response.body.updated).toBe(1);
    // Cache should be cleared after update
    expect(cache.store.size).toBe(0);

    // Next read should be a MISS and show the new quantity
    const after = await request(app).get('/api/branches/1/inventory');
    expect(after.headers['x-cache']).toBe('MISS');
    const scanner = after.body.find((item) => item.productId === 1);
    expect(scanner.quantity).toBe(99);
  });

  test('POST /api/branches/:id/inventory/batch returns 400 for invalid payload', async () => {
    const response = await request(app)
      .post('/api/branches/1/inventory/batch')
      .send({ updates: [{ productId: 1, quantity: -5 }] });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/quantity/i);
  });

  test('POST /api/branches/:id/inventory/batch returns 404 for unknown product (transaction rolls back)', async () => {
    const response = await request(app)
      .post('/api/branches/1/inventory/batch')
      .send({ updates: [{ productId: 999, quantity: 5 }] });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('Product not found');
  });
});
