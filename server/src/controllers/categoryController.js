import db from "../db/database.js";

export async function getAllCategories(req, res) {
  try {
    const result = await db.execute(`
      SELECT c.id, c.name, c.created_at, COUNT(t.id) AS task_count
      FROM categories c
      LEFT JOIN tasks t ON t.category = c.name
      GROUP BY c.id
      ORDER BY c.name ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("getAllCategories error:", error);
    res.status(500).json({ message: "Failed to fetch categories", error: error.message });
  }
}

export async function createCategory(req, res) {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const trimmed = name.trim();
    await db.execute({
      sql: "INSERT OR IGNORE INTO categories (name) VALUES (?)",
      args: [trimmed],
    });

    const result = await db.execute({
      sql: "SELECT * FROM categories WHERE name = ?",
      args: [trimmed],
    });
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("createCategory error:", error);
    res.status(500).json({ message: "Failed to create category", error: error.message });
  }
}

export async function deleteCategory(req, res) {
  try {
    const { id } = req.params;
    const catRes = await db.execute({
      sql: "SELECT * FROM categories WHERE id = ?",
      args: [id],
    });

    if (catRes.rows.length === 0) {
      return res.status(404).json({ message: "Category not found" });
    }

    const category = catRes.rows[0];
    if (category.name === "General") {
      return res.status(400).json({ message: "Default 'General' category cannot be deleted" });
    }

    const generalRes = await db.execute(
      "SELECT id FROM categories WHERE name = 'General'"
    );
    const generalId = generalRes.rows[0] ? Number(generalRes.rows[0].id) : null;

    await db.execute({
      sql: "UPDATE tasks SET category = 'General', category_id = ? WHERE category = ?",
      args: [generalId, category.name],
    });

    await db.execute({
      sql: "DELETE FROM categories WHERE id = ?",
      args: [id],
    });

    res.json({ message: "Category deleted" });
  } catch (error) {
    console.error("deleteCategory error:", error);
    res.status(500).json({ message: "Failed to delete category", error: error.message });
  }
}