import db from "./database.js";

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.exec(`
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

  const columns = db.prepare("PRAGMA table_info(tasks)").all().map((c) => c.name);
  if (!columns.includes("due_date")) {
    db.exec("ALTER TABLE tasks ADD COLUMN due_date TEXT");
  }
  if (!columns.includes("category")) {
    db.exec("ALTER TABLE tasks ADD COLUMN category TEXT DEFAULT 'General'");
  }
  if (!columns.includes("category_id")) {
    db.exec("ALTER TABLE tasks ADD COLUMN category_id INTEGER");
  }

  const defaultCategories = ["General", "Development", "Writing", "Personal", "Work"];
  const insertCat = db.prepare("INSERT OR IGNORE INTO categories (name) VALUES (?)");
  for (const name of defaultCategories) {
    insertCat.run(name);
  }

  console.log("Database initialized");
}

export default initDatabase;