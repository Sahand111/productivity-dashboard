import React, { useState } from "react";
import {
  CheckCircle2,
  MoreHorizontal,
  RotateCcw,
  Trash2,
  Pencil,
  Calendar as CalendarIcon,
  Tag,
  Loader2,
} from "lucide-react";
import { formatDate, isTaskOverdue } from "../../utils/taskHelpers";

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const isCompleted = task.status === "Completed";
  const overdue = isTaskOverdue(task);
  const formattedDue = formatDate(task.due_date);

  const handleToggle = async () => {
    setIsUpdating(true);
    await onToggle(task);
    setIsUpdating(false);
    setIsMenuOpen(false);
  };

  return (
    <div className="p-5 flex items-start gap-4 hover:bg-slate-50/50 dark:hover:bg-[#0D101B]/50 transition relative">
      <div className="pt-0.5">
        <button
          onClick={handleToggle}
          disabled={isUpdating}
          aria-label={isCompleted ? "Mark as incomplete" : "Mark as complete"}
          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
            isCompleted
              ? "bg-blue-600 border-blue-600 dark:bg-[#20C997] dark:border-[#20C997]"
              : "border-slate-300 dark:border-[#A4ADC4]/50 hover:border-blue-500 dark:hover:border-[#7055F5] bg-white dark:bg-transparent"
          } ${isUpdating ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isUpdating ? (
            <Loader2 className="w-3 h-3 text-white animate-spin" />
          ) : isCompleted ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
          ) : null}
        </button>
      </div>

      <div className="flex-1 min-w-0">
        <h3
          className={`text-sm font-semibold mb-1 ${
            isCompleted
              ? "text-slate-400 dark:text-[#A4ADC4]/50 line-through"
              : "text-slate-900 dark:text-[#F4F5FA]"
          }`}
        >
          {task.title}
        </h3>

        {task.description && (
          <p
            className={`text-xs mb-3 ${
              isCompleted
                ? "text-slate-300 dark:text-[#A4ADC4]/40"
                : "text-slate-500 dark:text-[#A4ADC4]"
            }`}
          >
            {task.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400 dark:text-[#A4ADC4]">
          <div
            className={`flex items-center gap-1.5 ${
              overdue ? "text-red-500 dark:text-red-400 font-semibold" : ""
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>{formattedDue || "No due date"}</span>
          </div>

          {task.category && (
            <div className="flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              <span>{task.category}</span>
            </div>
          )}

          {overdue && (
            <span className="text-red-600 dark:text-red-400 font-bold bg-red-50 dark:bg-red-500/15 px-2 py-0.5 rounded">
              Overdue
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span
          className={`px-3 py-1 text-[11px] font-bold rounded-full ${
            task.priority === "High"
              ? "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400"
              : task.priority === "Medium"
              ? "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
              : "bg-emerald-50 text-emerald-600 dark:bg-[#398BFA]/15 dark:text-[#398BFA]"
          }`}
        >
          {task.priority || "Medium"}
        </span>

        <div className="relative">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-1 text-slate-400 dark:text-[#A4ADC4] hover:text-slate-600 dark:hover:text-[#F4F5FA] rounded"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsMenuOpen(false)}
              />

              <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-[#191E30] rounded-xl shadow-xl border border-slate-100 dark:border-[#292F45] py-1 z-20">
                <button
                  onClick={handleToggle}
                  disabled={isUpdating}
                  className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-[#F4F5FA] hover:bg-slate-50 dark:hover:bg-[#0D101B] flex items-center gap-2 disabled:opacity-50"
                >
                  {isUpdating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500 dark:text-[#7055F5]" />
                  ) : isCompleted ? (
                    <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-[#20C997]" />
                  )}
                  Mark as {isCompleted ? "Todo" : "Complete"}
                </button>

                {onEdit && (
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onEdit(task);
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 dark:text-[#F4F5FA] hover:bg-slate-50 dark:hover:bg-[#0D101B] flex items-center gap-2"
                  >
                    <Pencil className="w-3.5 h-3.5 text-blue-500 dark:text-[#7055F5]" />
                    Edit Task
                  </button>
                )}

                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onDelete(task.id);
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Task
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}