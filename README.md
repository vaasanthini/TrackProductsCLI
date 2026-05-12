# product-tracker

A command-line tool to manage a local product inventory, backed by SQLite.

## Requirements

- Node.js 22.5+ (uses the built-in `node:sqlite` module — no external DB driver needed)

## Installation

```bash
npm install
```

## Usage

```bash
node src/index.js <command> [options]
```

Or, if installed globally via `npm link` or `npm install -g`:

```bash
product-tracker <command> [options]
```

---

## Commands

### `add <name> [price] [quantity] [category]`

Add a new product to the inventory.

```bash
node src/index.js add "Widget A" 9.99 100 electronics
node src/index.js add "Notepad"           # price, quantity, category are optional
```

---

### `list`

List all products. Optionally filter by category.

```bash
node src/index.js list
node src/index.js list --category electronics
```

**Options:**

| Flag | Description |
|------|-------------|
| `--category <text>` | Filter results to a specific category |

---

### `search <keyword>`

Search products by name or description (case-insensitive partial match).

```bash
node src/index.js search widget
```

---

### `get <id>`

Show a single product by its numeric ID.

```bash
node src/index.js get 3
```

---

### `update <id>`

Update one or more fields of an existing product.

```bash
node src/index.js update 3 --price 12.49
node src/index.js update 3 --name "Widget B" --quantity 50 --category gadgets
```

**Options:**

| Flag | Description |
|------|-------------|
| `--name <name>` | New product name |
| `--price <number>` | New price (0 or greater) |
| `--quantity <number>` | New quantity (0 or greater, whole number) |
| `--description <text>` | New description |
| `--category <text>` | New category |

---

### `delete <id>`

Permanently remove a product by ID.

```bash
node src/index.js delete 3
```

---

## Data storage

The inventory is stored in `products.db` (SQLite) in the project root. The file is created automatically on first run. Each product has the following fields:

| Field | Type | Notes |
|-------|------|-------|
| `id` | integer | Auto-assigned primary key |
| `name` | text | Required |
| `price` | real | Optional |
| `quantity` | integer | Optional |
| `description` | text | Optional |
| `category` | text | Optional |
| `created_at` | text | Set on insert |
| `updated_at` | text | Updated on every edit |

## Project structure

```
src/
  index.js    — CLI commands and output formatting
  db.js       — SQLite connection and table setup
  queries.js  — CRUD functions (add, list, search, get, update, delete)
```
