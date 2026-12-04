import db from "../db/database.js";

function ensureCategoriesTable() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export function getAllCategories(req, res) {
  try {
    ensureCategoriesTable();
    const categories = db
      .prepare(`
        SELECT c.id, c.name, c.created_at, COUNT(t.id) AS task_count
        FROM categories c
        LEFT JOIN tasks t ON t.category = c.name
        GROUP BY c.id
        ORDER BY c.name ASC
      `)
      .all();
    res.json(categories);
  } catch (error) {
    console.error("getAllCategories error:", error);
    res.status(500).json({ message: "Failed to fetch categories", error: error.message });
  }
}

export function createCategory(req, res) {
  try {
    ensureCategoriesTable();
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const trimmed = name.trim();
    db.prepare("INSERT OR IGNORE INTO categories (name) VALUES (?)").run(trimmed);

    const category = db
      .prepare("SELECT * FROM categories WHERE name = ?")
      .get(trimmed);
    res.status(201).json(category);
  } catch (error) {
    console.error("createCategory error:", error);
    res.status(500).json({ message: "Failed to create category", error: error.message });
  }
}

export function deleteCategory(req, res) {
  try {
    ensureCategoriesTable();
    const { id } = req.params;
    const category = db
      .prepare("SELECT * FROM categories WHERE id = ?")
      .get(id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (category.name === "General") {
      return res.status(400).json({ message: "Default 'General' category cannot be deleted" });
    }

    const general = db
      .prepare("SELECT id FROM categories WHERE name = 'General'")
      .get();

    db.prepare(
      "UPDATE tasks SET category = 'General', category_id = ? WHERE category = ?"
    ).run(general ? general.id : null, category.name);

    db.prepare("DELETE FROM categories WHERE id = ?").run(id);

    res.json({ message: "Category deleted" });
  } catch (error) {
    console.error("deleteCategory error:", error);
    res.status(500).json({ message: "Failed to delete category", error: error.message });
  }
}