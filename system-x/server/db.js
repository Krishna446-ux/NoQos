async function getBranches(pool) {
  const [rows] = await pool.execute('SELECT id, name FROM branches ORDER BY id');
  return rows;
}

async function getInventory(pool, branchId) {
  const [branchRows] = await pool.execute('SELECT id FROM branches WHERE id = ?', [branchId]);
  if (branchRows.length === 0) {
    return null;
  }

  const [rows] = await pool.execute(
    `SELECT p.id AS productId, p.sku, p.name, i.quantity, i.updated_at AS updatedAt
     FROM inventory i
     JOIN products p ON p.id = i.product_id
     WHERE i.branch_id = ?
     ORDER BY p.id`,
    [branchId]
  );
  return rows;
}

async function updateInventory(pool, branchId, updates) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [branchRows] = await connection.execute('SELECT id FROM branches WHERE id = ?', [branchId]);
    if (branchRows.length === 0) {
      await connection.rollback();
      return { error: 'Branch not found' };
    }

    for (const item of updates) {
      const [result] = await connection.execute(
        `INSERT INTO inventory (branch_id, product_id, quantity)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quantity = ?`,
        [branchId, item.productId, item.quantity, item.quantity]
      );
      // No rows affected/matched check is unreliable across MySQL modes; FK will catch bad product.
      void result;
    }

    await connection.commit();
    return { updated: updates.length };
  } catch (error) {
    await connection.rollback();
    // Foreign key error means the product does not exist.
    if (error.code === 'ER_NO_REFERENCED_ROW_2' || error.code === 'ER_NO_REFERENCED_ROW' ||
        error.errno === 1452 || error.errno === 1216) {
      return { error: 'Product not found' };
    }
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { getBranches, getInventory, updateInventory };
