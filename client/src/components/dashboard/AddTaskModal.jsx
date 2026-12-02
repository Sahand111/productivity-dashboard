import React, { useState, useEffect } from "react";
import { X, Loader2, Plus } from "lucide-react";

const DEFAULT_FORM = {
  title: "",
  description: "",
  priority: "Medium",
  due_date: "",
  category: "General",
};

const BASE_CATEGORIES = [
  "General",
  "Development",
  "Writing",
  "Personal",
  "Work",
];

export default function AddTaskModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
  initialTask = null,
  availableCategories = [],
  onCreateCategory,
}) {
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState("");

  const categoryOptions = Array.from(
    new Set([
      ...BASE_CATEGORIES,
      ...availableCategories.filter(Boolean),
      ...(formData.category ? [formData.category] : []),
    ])
  );

  useEffect(() => {
    if (isOpen) {
      setIsAddingCategory(false);
      setCustomCategory("");
      if (initialTask) {
        setFormData({
          title: initialTask.title || "",
          description: initialTask.description || "",
          priority: initialTask.priority || "Medium",
          due_date: initialTask.due_date || "",
          category: initialTask.category || "General",
        });
      } else {
        setFormData(DEFAULT_FORM);
      }
    }
  }, [isOpen, initialTask]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialTask);

  const handleConfirmCustomCategory = async () => {
    const trimmed = customCategory.trim();
    if (trimmed) {
      if (onCreateCategory) {
        await onCreateCategory(trimmed);
      }
      setFormData((prev) => ({ ...prev, category: trimmed }));
    }
    setCustomCategory("");
    setIsAddingCategory(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const finalCategory =
      isAddingCategory && customCategory.trim()
        ? customCategory.trim()
        : formData.category || "General";

    const payload = {
      ...formData,
      category: finalCategory,
      due_date: formData.due_date || null,
    };

    const success = await onSubmit(payload);
    if (success) {
      setFormData(DEFAULT_FORM);
      setIsAddingCategory(false);
      setCustomCategory("");
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white dark:bg-[#191E30] border border-transparent dark:border-[#292F45] rounded-2xl shadow-xl w-full max-w-md overflow-hidden transition-colors">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-[#292F45]">
          <h2 className="text-lg font-bold text-slate-900 dark:text-[#F4F5FA]">
            {isEditing ? "Edit Task" : "Add New Task"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 dark:text-[#A4ADC4] hover:text-slate-600 dark:hover:text-[#F4F5FA] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-[#A4ADC4] mb-1.5">
              Task Title *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] rounded-xl text-sm text-slate-900 dark:text-[#F4F5FA] placeholder:text-slate-400 dark:placeholder:text-[#A4ADC4]/60 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-[#7055F5]/30 focus:border-blue-500 dark:focus:border-[#7055F5] transition"
              placeholder="e.g., Finish the personal weblog project"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-[#A4ADC4] mb-1.5">
              Description
            </label>
            <textarea
              rows="3"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] rounded-xl text-sm text-slate-900 dark:text-[#F4F5FA] placeholder:text-slate-400 dark:placeholder:text-[#A4ADC4]/60 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-[#7055F5]/30 focus:border-blue-500 dark:focus:border-[#7055F5] transition resize-none"
              placeholder="Add details..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#A4ADC4] mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                value={formData.due_date}
                onChange={(e) =>
                  setFormData({ ...formData, due_date: e.target.value })
                }
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] rounded-xl text-sm text-slate-700 dark:text-[#F4F5FA] dark:[color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-[#7055F5]/30 focus:border-blue-500 dark:focus:border-[#7055F5] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-[#A4ADC4] mb-1.5">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] rounded-xl text-sm text-slate-700 dark:text-[#F4F5FA] focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-[#7055F5]/30 focus:border-blue-500 dark:focus:border-[#7055F5] transition cursor-pointer"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-[#A4ADC4]">
                Category
              </label>
              {!isAddingCategory && (
                <button
                  type="button"
                  onClick={() => setIsAddingCategory(true)}
                  className="text-xs font-semibold text-blue-600 dark:text-[#7055F5] hover:opacity-80 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> New category
                </button>
              )}
            </div>

            {isAddingCategory ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  autoFocus
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleConfirmCustomCategory();
                    }
                  }}
                  placeholder="Enter new category name..."
                  className="flex-1 px-3 py-2 bg-slate-50 dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] rounded-xl text-sm text-slate-900 dark:text-[#F4F5FA] placeholder:text-slate-400 dark:placeholder:text-[#A4ADC4]/60 focus:outline-none focus:ring-2 focus:ring-[#7055F5]/30 focus:border-[#7055F5]"
                />
                <button
                  type="button"
                  onClick={handleConfirmCustomCategory}
                  className="px-3 py-2 bg-blue-600 dark:bg-[#7055F5] text-white text-xs font-semibold rounded-xl hover:bg-blue-700 dark:hover:bg-[#5E43E8] transition"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingCategory(false);
                    setCustomCategory("");
                  }}
                  className="px-2.5 py-2 bg-slate-100 dark:bg-[#0D101B] border border-transparent dark:border-[#292F45] text-slate-600 dark:text-[#A4ADC4] text-xs font-semibold rounded-xl hover:bg-slate-200 dark:hover:bg-[#292F45]/60 transition"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] rounded-xl text-sm text-slate-700 dark:text-[#F4F5FA] focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-[#7055F5]/30 focus:border-blue-500 dark:focus:border-[#7055F5] transition cursor-pointer"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-white dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] text-slate-700 dark:text-[#A4ADC4] text-sm font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-[#292F45]/50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !formData.title.trim()}
              className="flex-1 px-4 py-2.5 bg-blue-600 dark:bg-[#7055F5] text-white text-sm font-medium rounded-xl hover:bg-blue-700 dark:hover:bg-[#5E43E8] shadow-lg shadow-blue-600/20 dark:shadow-[#7055F5]/25 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Task"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}