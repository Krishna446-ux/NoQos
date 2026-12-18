function parseBranchId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) return null;
  return id;
}

function parseUpdates(body) {
  const updates = body && body.updates;
  if (!Array.isArray(updates) || updates.length < 1 || updates.length > 100) {
    return { error: 'Provide 1-100 inventory updates' };
  }

  const seen = new Set();
  const clean = [];
  for (const item of updates) {
    const productId = item && item.productId;
    const quantity = item && item.quantity;
    if (!Number.isInteger(productId) || productId < 1 ||
        !Number.isInteger(quantity) || quantity < 0 || quantity > 1000000) {
      return { error: 'Each update needs a valid productId and quantity (0-1000000)' };
    }
    if (seen.has(productId)) return { error: 'Duplicate product ID in batch' };
    seen.add(productId);
    clean.push({ productId, quantity });
  }
  return { updates: clean };
}

module.exports = { parseBranchId, parseUpdates };
