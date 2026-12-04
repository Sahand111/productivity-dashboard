import { useState, useEffect, useCallback } from "react";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/taskApi";

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (taskData) => {
    try {
      const created = await createTask(taskData);
      setTasks((prev) => [created, ...prev]);
      return true;
    } catch (err) {
      setError(err.message || "Failed to create task");
      return false;
    }
  };

  const editTask = async (id, taskData) => {
    try {
      const updated = await updateTask(id, taskData);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      return true;
    } catch (err) {
      setError(err.message || "Failed to update task");
      return false;
    }
  };

  const toggleComplete = async (task) => {
    const updatedStatus = task.status === "Completed" ? "Todo" : "Completed";
    const previousTasks = [...tasks];

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: updatedStatus } : t))
    );

    try {
      const saved = await updateTask(task.id, {
        title: task.title,
        description: task.description ?? "",
        status: updatedStatus,
        priority: task.priority ?? "Medium",
        due_date: task.due_date ?? null,
        category: task.category ?? "General",
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? saved : t)));
    } catch (err) {
      setTasks(previousTasks);
      setError(err.message || "Failed to update task");
    }
  };

  const removeTask = async (id) => {
    const previousTasks = [...tasks];
    setTasks((prev) => prev.filter((t) => t.id !== id));

    try {
      await deleteTask(id);
    } catch (err) {
      setTasks(previousTasks);
      setError(err.message || "Failed to delete task");
    }
  };

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    addTask,
    editTask,
    toggleComplete,
    removeTask,
  };
}