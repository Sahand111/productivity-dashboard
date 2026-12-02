import React, { useState } from "react";
import { Moon, Sun, Monitor, Tag, Plus, Trash2 } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useCategories } from "../hooks/useCategories";

export default function Settings() {
  const { darkMode, toggleTheme } = useTheme();
  const { categories, addCategory, removeCategory } = useCategories();
  const [newCategory, setNewCategory] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    setIsAdding(true);
    await addCategory(newCategory.trim());
    setNewCategory("");
    setIsAdding(false);
  };

  const handleDeleteCategory = async (cat) => {
    if (
      !window.confirm(
        `Delete category "${cat.name}"? Any tasks in it will move to General.`
      )
    ) {
      return;
    }
    await removeCategory(cat.id);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-[#F4F5FA] mb-1">
          Settings
        </h1>
        <p className="text-slate-500 dark:text-[#A4ADC4] text-sm">
          Manage your appearance preferences and task categories.
        </p>
      </div>

      {/* Appearance Card */}
      <div className="bg-white dark:bg-[#191E30] p-6 rounded-2xl border border-slate-200 dark:border-[#292F45] shadow-sm transition-colors">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="p-2 bg-slate-100 dark:bg-[#0D101B] rounded-xl">
            <Monitor className="w-4 h-4 text-slate-600 dark:text-[#7055F5]" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-[#F4F5FA]">
              Appearance
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A4ADC4]">
              Switch between light and dark themes
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#0D101B] border border-slate-100 dark:border-[#292F45]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-[#7055F5]/20 flex items-center justify-center">
              {darkMode ? (
                <Moon className="w-5 h-5 text-[#7055F5]" />
              ) : (
                <Sun className="w-5 h-5 text-blue-600" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-[#F4F5FA]">
                Dark Mode
              </p>
              <p className="text-xs text-slate-500 dark:text-[#A4ADC4]">
                {darkMode
                  ? "Midnight theme is currently active"
                  : "Light theme is currently active"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            role="switch"
            aria-checked={darkMode}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              darkMode ? "bg-[#7055F5]" : "bg-slate-300"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                darkMode ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Manage Categories Card */}
      <div className="bg-white dark:bg-[#191E30] p-6 rounded-2xl border border-slate-200 dark:border-[#292F45] shadow-sm transition-colors">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="p-2 bg-slate-100 dark:bg-[#0D101B] rounded-xl">
            <Tag className="w-4 h-4 text-slate-600 dark:text-[#7055F5]" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-[#F4F5FA]">
              Task Categories
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A4ADC4]">
              Create or remove custom categories stored in your database
            </p>
          </div>
        </div>

        <form onSubmit={handleAddCategory} className="flex gap-2.5 mb-5">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="e.g., Design, Fitness, Study..."
            className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] rounded-xl text-sm text-slate-900 dark:text-[#F4F5FA] placeholder:text-slate-400 dark:placeholder:text-[#A4ADC4]/60 focus:outline-none focus:ring-2 focus:ring-[#7055F5]/30 focus:border-[#7055F5] transition"
          />
          <button
            type="submit"
            disabled={isAdding || !newCategory.trim()}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 dark:bg-[#7055F5] hover:bg-blue-700 dark:hover:bg-[#5E43E8] text-white text-sm font-medium rounded-xl shadow-sm transition disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </form>

        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] text-sm text-slate-700 dark:text-[#F4F5FA]"
            >
              <span className="w-2 h-2 rounded-full bg-blue-500 dark:bg-[#7055F5]" />
              <span className="font-medium">{cat.name}</span>
              {cat.task_count !== undefined && (
                <span className="text-xs text-slate-400 dark:text-[#A4ADC4]">
                  ({cat.task_count})
                </span>
              )}
              {cat.name !== "General" && (
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  title={`Delete ${cat.name}`}
                  className="ml-1 text-slate-400 dark:text-[#A4ADC4] hover:text-red-500 dark:hover:text-red-400 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}