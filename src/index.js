#!/usr/bin/env node
import { program } from 'commander';
import { addProduct, listProducts, searchProducts, getProduct, updateProduct, deleteProduct } from './queries.js';

const COL_MAX = { name: 25, description: 25, category: 15 };

function trunc(str, max) {
  return str.length > max ? str.slice(0, max - 1) + '…' : str;
}

function printTable(rows) {
  if (rows.length === 0) {
    console.log('(no products found)');
    return;
  }
  const cols = ['id', 'name', 'price', 'quantity', 'category', 'description', 'created_at', 'updated_at'];
  const cell = (col, val) => {
    const s = String(val ?? '');
    return COL_MAX[col] ? trunc(s, COL_MAX[col]) : s;
  };
  const widths = cols.map(c =>
    Math.max(c.length, ...rows.map(r => cell(c, r[c]).length))
  );
  const hr = widths.map(w => '-'.repeat(w + 2)).join('+');
  const header = cols.map((c, i) => ` ${c.padEnd(widths[i])} `).join('|');
  console.log(hr);
  console.log(header);
  console.log(hr);
  for (const row of rows) {
    console.log(cols.map((c, i) => ` ${cell(c, row[c]).padEnd(widths[i])} `).join('|'));
  }
  console.log(hr);
}

function parseId(val) {
  const n = parseInt(val, 10);
  if (isNaN(n) || n <= 0 || String(n) !== val.trim()) {
    console.error(`Invalid ID "${val}": must be a positive integer.`);
    process.exit(1);
  }
  return n;
}

function parsePrice(val) {
  const n = parseFloat(val);
  if (isNaN(n)) {
    console.error(`Invalid price "${val}": must be a number.`);
    process.exit(1);
  }
  if (n < 0) {
    console.error(`Invalid price "${val}": must be 0 or greater.`);
    process.exit(1);
  }
  return n;
}

function parseQuantity(val) {
  const n = parseInt(val, 10);
  if (isNaN(n) || String(n) !== val.trim()) {
    console.error(`Invalid quantity "${val}": must be a whole number.`);
    process.exit(1);
  }
  if (n < 0) {
    console.error(`Invalid quantity "${val}": must be 0 or greater.`);
    process.exit(1);
  }
  return n;
}

function parseName(val) {
  const trimmed = val.trim();
  if (!trimmed) {
    console.error('Name cannot be empty or whitespace only.');
    process.exit(1);
  }
  return trimmed;
}

program.name('product-tracker').description('SQLite product inventory tracker').version('1.0.0');

program
  .command('add <name> [price] [quantity] [category]')
  .description('Add a new product')
  .action((name, price, quantity, category) => {
    const product = addProduct({
      name: parseName(name),
      price: price !== undefined ? parsePrice(price) : undefined,
      quantity: quantity !== undefined ? parseQuantity(quantity) : undefined,
      category,
    });
    console.log(`Added product #${product.id}`);
    printTable([product]);
  });

program
  .command('list')
  .description('List all products')
  .option('--category <text>', 'Filter by category')
  .action(opts => {
    const rows = listProducts(opts);
    printTable(rows);
  });

program
  .command('search <keyword>')
  .description('Search products by name or description')
  .action(keyword => {
    const rows = searchProducts(keyword);
    printTable(rows);
  });

program
  .command('get <id>')
  .description('Show a single product by ID')
  .action(id => {
    const numId = parseId(id);
    const product = getProduct(numId);
    if (!product) {
      console.error(`Product ${numId} not found.`);
      process.exit(1);
    }
    printTable([product]);
  });

program
  .command('update <id>')
  .description('Update a product by ID')
  .option('--name <name>', 'New name', parseName)
  .option('--price <number>', 'New price', parsePrice)
  .option('--quantity <number>', 'New quantity', parseQuantity)
  .option('--description <text>', 'New description')
  .option('--category <text>', 'New category')
  .action((id, opts) => {
    const numId = parseId(id);
    if (!getProduct(numId)) {
      console.error(`Product ${numId} not found.`);
      process.exit(1);
    }
    try {
      const updated = updateProduct(numId, opts);
      console.log(`Updated product #${numId}`);
      printTable([updated]);
    } catch (err) {
      console.error(err.message);
      process.exit(1);
    }
  });

program
  .command('delete <id>')
  .description('Delete a product by ID')
  .action(id => {
    const numId = parseId(id);
    const deleted = deleteProduct(numId);
    if (!deleted) {
      console.error(`Product ${numId} not found.`);
      process.exit(1);
    }
    console.log(`Deleted product #${numId}: ${deleted.name}`);
  });

program.parse();
