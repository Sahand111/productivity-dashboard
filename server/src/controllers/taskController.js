import db from "../db/database.js";

function ensureTaskColumns() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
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
}

function resolveCategory(categoryName) {
  ensureTaskColumns();
  const cleanName =
    categoryName && categoryName.trim() ? categoryName.trim() : "General";
  db.prepare("INSERT OR IGNORE INTO categories (name) VALUES (?)").run(cleanName);
  return db.prepare("SELECT * FROM categories WHERE name = ?").get(cleanName);
}

export function getTasks(req, res) {
  try {
    ensureTaskColumns();
    const tasks = db.prepare("SELECT * FROM tasks ORDER BY id DESC").all();
    res.json(tasks);
  } catch (error) {
    console.error("getTasks error:", error);
    res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
}

export function getTaskById(req, res) {
  try {
    const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    console.error("getTaskById error:", error);
    res.status(500).json({ message: "Failed to fetch task", error: error.message });
  }
}

export function createTask(req, res) {
  try {
    const {
      title,
      description = "",
      status = "Todo",
      priority = "Medium",
      due_date = null,
      category = "General",
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    const catRow = resolveCategory(category);

    const result = db
      .prepare(`
        INSERT INTO tasks (title, description, status, priority, due_date, category, category_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        title.trim(),
        description,
        status,
        priority,
        due_date || null,
        catRow.name,
        catRow.id
      );

    const createdTask = db
      .prepare("SELECT * FROM tasks WHERE id = ?")
      .get(result.lastInsertRowid);
    res.status(201).json(createdTask);
  } catch (error) {
    console.error("createTask error:", error);
    res.status(500).json({ message: "Failed to create task", error: error.message });
  }
}

export function updateTask(req, res) {
  try {
    ensureTaskColumns();
    const { id } = req.params;
    const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
    if (!existing) {
      return res.status(404).json({ message: "Task not found" });
    }

    const { title, description, status, priority, due_date, category } = req.body;

    const nextTitle =
      typeof title === "string" && title.trim() !== ""
        ? title.trim()
        : existing.title;
    const nextDescription =
      description !== undefined ? String(description ?? "") : existing.description ?? "";
    const nextStatus = status !== undefined ? status : existing.status ?? "Todo";
    const nextPriority = priority !== undefined ? priority : existing.priority ?? "Medium";
    const nextDueDate =
      due_date !== undefined ? (due_date || null) : (existing.due_date || null);

    const catRow = resolveCategory(
      category !== undefined ? category : existing.category
    );

    db.prepare(`
      UPDATE tasks
      SET
        title = ?,
        description = ?,
        status = ?,
        priority = ?,
        due_date = ?,
        category = ?,
        category_id = ?
      WHERE id = ?
    `).run(
      nextTitle,
      nextDescription,
      nextStatus,
      nextPriority,
      nextDueDate,
      catRow ? catRow.name : "General",
      catRow ? catRow.id : null,
      id
    );

    const updatedTask = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
    res.json(updatedTask);
  } catch (error) {
    console.error("updateTask error:", error);
    res.status(500).json({ message: "Failed to update task", error: error.message });
  }
}

export function deleteTask(req, res) {
  try {
    const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.json({ message: "Task deleted" });
  } catch (error) {
    console.error("deleteTask error:", error);
    res.status(500).json({ message: "Failed to delete task", error: error.message });
  }
}