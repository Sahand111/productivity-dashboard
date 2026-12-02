import db from "../db/database.js";

async function resolveCategory(categoryName) {
  const cleanName =
    categoryName && categoryName.trim() ? categoryName.trim() : "General";

  await db.execute({
    sql: "INSERT OR IGNORE INTO categories (name) VALUES (?)",
    args: [cleanName],
  });

  const result = await db.execute({
    sql: "SELECT * FROM categories WHERE name = ?",
    args: [cleanName],
  });
  return result.rows[0];
}

export async function getTasks(req, res) {
  try {
    const result = await db.execute("SELECT * FROM tasks ORDER BY id DESC");
    res.json(result.rows);
  } catch (error) {
    console.error("getTasks error:", error);
    res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
}

export async function getTaskById(req, res) {
  try {
    const result = await db.execute({
      sql: "SELECT * FROM tasks WHERE id = ?",
      args: [req.params.id],
    });
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("getTaskById error:", error);
    res.status(500).json({ message: "Failed to fetch task", error: error.message });
  }
}

export async function createTask(req, res) {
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

    const catRow = await resolveCategory(category);

    const insertResult = await db.execute({
      sql: `
        INSERT INTO tasks (title, description, status, priority, due_date, category, category_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        title.trim(),
        description,
        status,
        priority,
        due_date || null,
        catRow.name,
        Number(catRow.id),
      ],
    });

    const created = await db.execute({
      sql: "SELECT * FROM tasks WHERE id = ?",
      args: [Number(insertResult.lastInsertRowid)],
    });
    res.status(201).json(created.rows[0]);
  } catch (error) {
    console.error("createTask error:", error);
    res.status(500).json({ message: "Failed to create task", error: error.message });
  }
}

export async function updateTask(req, res) {
  try {
    const { id } = req.params;
    const existingRes = await db.execute({
      sql: "SELECT * FROM tasks WHERE id = ?",
      args: [id],
    });

    if (existingRes.rows.length === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    const existing = existingRes.rows[0];
    const { title, description, status, priority, due_date, category } = req.body;

    const nextTitle =
      title !== undefined && title.trim() !== "" ? title.trim() : existing.title;
    const nextDescription =
      description !== undefined ? description : existing.description;
    const nextStatus = status !== undefined ? status : existing.status;
    const nextPriority = priority !== undefined ? priority : existing.priority;
    const nextDueDate = due_date !== undefined ? due_date : existing.due_date;

    const catRow =
      category !== undefined
        ? await resolveCategory(category)
        : await resolveCategory(existing.category);

    await db.execute({
      sql: `
        UPDATE tasks
        SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, category = ?, category_id = ?
        WHERE id = ?
      `,
      args: [
        nextTitle,
        nextDescription,
        nextStatus,
        nextPriority,
        nextDueDate,
        catRow.name,
        Number(catRow.id),
        id,
      ],
    });

    const updated = await db.execute({
      sql: "SELECT * FROM tasks WHERE id = ?",
      args: [id],
    });
    res.json(updated.rows[0]);
  } catch (error) {
    console.error("updateTask error:", error);
    res.status(500).json({ message: "Failed to update task", error: error.message });
  }
}

export async function deleteTask(req, res) {
  try {
    const result = await db.execute({
      sql: "DELETE FROM tasks WHERE id = ?",
      args: [req.params.id],
    });
    if (result.rowsAffected === 0) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.json({ message: "Task deleted" });
  } catch (error) {
    console.error("deleteTask error:", error);
    res.status(500).json({ message: "Failed to delete task", error: error.message });
  }
}