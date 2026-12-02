import { useState, useEffect, useCallback } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "../services/taskApi";

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load tasks:", err);
      setError(err.message || "Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadInitialTasks = async () => {
      try {
        const data = await getTasks();
        if (!ignore) {
          setTasks(Array.isArray(data) ? data : []);
          setError(null);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load tasks:", err);
          setError(err.message || "Could not connect to server.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadInitialTasks();
    return () => {
      ignore = true;
    };
  }, []);

  const toggleComplete = async (task) => {
    const isCompleted = task.status === "Completed";
    const newStatus = isCompleted ? "Todo" : "Completed";
    const previousTasks = tasks;

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t))
    );

    try {
      const updatedTask = await updateTask(task.id, { status: newStatus });
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? updatedTask : t))
      );
    } catch (err) {
      console.error("Update failed, reverting UI:", err);
      setTasks(previousTasks);
    }
  };

  const addTask = async (taskData) => {
    try {
      const created = await createTask(taskData);
      setTasks((prev) => [created, ...prev]);
      return true;
    } catch (err) {
      console.error("Failed to create task:", err);
      return false;
    }
  };

  const editTask = async (id, updates) => {
    try {
      const updated = await updateTask(id, updates);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      return true;
    } catch (err) {
      console.error("Failed to edit task:", err);
      return false;
    }
  };

  const removeTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    const previousTasks = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    try {
      await deleteTask(taskId);
    } catch (err) {
      console.error("Failed to delete task:", err);
      setTasks(previousTasks);
    }
  };

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    toggleComplete,
    addTask,
    editTask,
    removeTask,
  };
}