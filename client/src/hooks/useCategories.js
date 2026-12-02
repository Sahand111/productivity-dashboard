import { useState, useEffect, useCallback } from "react";
import {
  getCategories,
  createCategory,
  deleteCategory,
} from "../services/categoryApi";

export function useCategories() {
  const [categories, setCategories] = useState([]);

  const fetchCategories = useCallback(async () => {
    try {
      const data = await getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadInitialCategories = async () => {
      try {
        const data = await getCategories();
        if (!ignore) {
          setCategories(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load categories:", err);
        }
      }
    };

    loadInitialCategories();
    return () => {
      ignore = true;
    };
  }, []);

  const addCategory = async (name) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    try {
      const created = await createCategory(trimmed);
      await fetchCategories();
      return created;
    } catch (err) {
      console.error("Failed to create category:", err);
      return null;
    }
  };

  const removeCategory = async (id) => {
    try {
      await deleteCategory(id);
      await fetchCategories();
      return true;
    } catch (err) {
      console.error("Failed to delete category:", err);
      return false;
    }
  };

  return {
    categories,
    fetchCategories,
    addCategory,
    removeCategory,
  };
}