import React, { useState } from "react";
import { Tag, Plus, Trash2, Check, X } from "lucide-react";

export default function CategoryFilterWidget({
  categories,
  tasks,
  selectedCategory,
  onSelectCategory,
  onAddCategory,
  onDeleteCategory,
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await onAddCategory(newName.trim());
    setNewName("");
    setIsAdding(false);
  };

  const handleDelete = async (e, cat) => {
    e.stopPropagation();
    if (!window.confirm(`Delete category "${cat.name}"? Tasks will move to General.`)) {
      return;
    }
    const deleted = await onDeleteCategory(cat.id);
    if (deleted && selectedCategory === cat.name) {
      onSelectCategory("All");
    }
  };

  const getCountForCategory = (catName) =>
    tasks.filter((t) => (t.category || "General") === catName).length;

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800 dark:text-white">
            Filter by Category
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="flex items-center gap-1.5 mb-4">
          <input
            type="text"
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New category..."
            className="flex-1 min-w-0 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <button
            type="submit"
            aria-label="Save category"
            className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdding(false);
              setNewName("");
            }}
            aria-label="Cancel"
            className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-lg hover:bg-slate-200 transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </form>
      )}

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => onSelectCategory("All")}
          className="w-full flex items-center justify-between text-left group py-0.5"
        >
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full border-2 border-blue-500 flex items-center justify-center">
              {selectedCategory === "All" && (
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              )}
            </div>
            <span
              className={`text-sm ${
                selectedCategory === "All"
                  ? "text-slate-900 dark:text-white font-medium"
                  : "text-slate-500 dark:text-slate-400 group-hover:text-slate-700"
              }`}
            >
              All Categories
            </span>
          </div>
          <span className="text-xs font-medium text-slate-400">
            {tasks.length}
          </span>
        </button>

        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.name;
          const count = getCountForCategory(cat.name);

          return (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(cat.name)}
              className="flex items-center justify-between cursor-pointer group py-0.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-3 h-3 rounded-full border-2 border-indigo-500 flex items-center justify-center shrink-0">
                  {isSelected && (
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  )}
                </div>
                <span
                  className={`text-sm truncate ${
                    isSelected
                      ? "text-slate-900 dark:text-white font-medium"
                      : "text-slate-500 dark:text-slate-400 group-hover:text-slate-700"
                  }`}
                >
                  {cat.name}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-medium text-slate-400">
                  {count}
                </span>
                {cat.name !== "General" && (
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, cat)}
                    title={`Delete ${cat.name}`}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}