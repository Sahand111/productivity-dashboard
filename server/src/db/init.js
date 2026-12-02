import db from "./database.js";

async function initDatabase() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      status TEXT DEFAULT 'Todo',
      priority TEXT DEFAULT 'Medium',
      due_date TEXT,
      category TEXT DEFAULT 'General',
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const info = await db.execute("PRAGMA table_info(tasks)");
  const columnNames = info.rows.map((col) => col.name);

  if (!columnNames.includes("due_date")) {
    await db.execute("ALTER TABLE tasks ADD COLUMN due_date TEXT");
  }
  if (!columnNames.includes("category")) {
    await db.execute("ALTER TABLE tasks ADD COLUMN category TEXT DEFAULT 'General'");
  }
  if (!columnNames.includes("category_id")) {
    await db.execute("ALTER TABLE tasks ADD COLUMN category_id INTEGER");
  }

  const defaultCategories = ["General", "Development", "Writing", "Personal", "Work"];
  for (const name of defaultCategories) {
    await db.execute({
      sql: "INSERT OR IGNORE INTO categories (name) VALUES (?)",
      args: [name],
    });
  }

  console.log("Database initialized");
}

export default initDatabase;