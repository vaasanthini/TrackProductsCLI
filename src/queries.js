import db from './db.js';

const UPDATABLE_FIELDS = ['name', 'price', 'quantity', 'description', 'category'];

export function addProduct({ name, price, quantity, description, category }) {
  const stmt = db.prepare(`
    INSERT INTO products (name, price, quantity, description, category)
    VALUES (@name, @price, @quantity, @description, @category)
  `);
  const result = stmt.run({
    name,
    price: price ?? null,
    quantity: quantity ?? null,
    description: description ?? null,
    category: category ?? null,
  });
  return getProduct(result.lastInsertRowid);
}

export function listProducts({ category } = {}) {
  if (category) {
    return db.prepare('SELECT * FROM products WHERE category = @category ORDER BY id').all({ category });
  }
  return db.prepare('SELECT * FROM products ORDER BY id').all();
}

export function searchProducts(keyword) {
  const pattern = `%${keyword}%`;
  return db.prepare(
    'SELECT * FROM products WHERE name LIKE @namePat OR description LIKE @descPat ORDER BY id'
  ).all({ namePat: pattern, descPat: pattern });
}

export function getProduct(id) {
  return db.prepare('SELECT * FROM products WHERE id = @id').get({ id });
}

export function updateProduct(id, fields) {
  const toUpdate = Object.fromEntries(
    Object.entries(fields).filter(([k, v]) => UPDATABLE_FIELDS.includes(k) && v !== undefined)
  );

  if (Object.keys(toUpdate).length === 0) {
    throw new Error('No valid fields provided to update.');
  }

  // Build SET clause with named placeholders — field names come from UPDATABLE_FIELDS allowlist
  const setClause = Object.keys(toUpdate)
    .map(k => `${k} = @${k}`)
    .join(', ');

  const stmt = db.prepare(
    `UPDATE products SET ${setClause}, updated_at = datetime('now') WHERE id = @id`
  );
  const result = stmt.run({ ...toUpdate, id });

  if (result.changes === 0) return null;
  return getProduct(id);
}

export function deleteProduct(id) {
  const product = getProduct(id);
  if (!product) return null;
  db.prepare('DELETE FROM products WHERE id = @id').run({ id });
  return product;
}
