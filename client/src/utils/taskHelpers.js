export const formatDate = (dateString) => {
  if (!dateString) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [year, month, day] = dateString.split("-").map(Number);
    const localDate = new Date(year, month - 1, day);
    return localDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  const d = new Date(dateString.replace(" ", "T"));
  if (isNaN(d.getTime())) return dateString;

  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const getTodayISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const isTaskOverdue = (task) => {
  if (!task || task.status === "Completed" || !task.due_date) return false;
  const dueStr = task.due_date.split(" ")[0];
  return dueStr < getTodayISO();
};

export const sortTasks = (tasks, sortBy = "dueDate") => {
  const priorityRank = { High: 1, Medium: 2, Low: 3 };

  return [...tasks].sort((a, b) => {
    if (sortBy === "priority") {
      return (priorityRank[a.priority] || 4) - (priorityRank[b.priority] || 4);
    }

    if (sortBy === "created") {
      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    }

    if (!a.due_date && !b.due_date) return 0;
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;
    return a.due_date.localeCompare(b.due_date);
  });
};