import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  MoreVertical,
  Pencil,
  Trash2,
  Calendar,
  Tag,
  RotateCcw,
} from "lucide-react";
import { isTaskOverdue } from "../../utils/taskHelpers";

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [isSelected, setIsSelected] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const rowRef = useRef(null);

  const isCompleted = task.status === "Completed";
  const overdue = isTaskOverdue(task);

  const openMenu = (e) => {
    if (e) e.stopPropagation();
    setIsSelected(true);

    if (!menuOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const menuWidth = 184;
      const menuHeight = 132;
      const spaceBelow = window.innerHeight - rect.bottom;

      const top =
        spaceBelow < menuHeight + 12
          ? Math.max(8, rect.top - menuHeight - 6)
          : rect.bottom + 6;
      const left = Math.max(8, rect.right - menuWidth);

      setMenuPos({ top, left });
    }
    setMenuOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleOutsideClick = (e) => {
      const clickedInsideRow =
        rowRef.current && rowRef.current.contains(e.target);
      const clickedInsideMenu =
        menuRef.current && menuRef.current.contains(e.target);

      if (!clickedInsideRow && !clickedInsideMenu) {
        setIsSelected(false);
        setMenuOpen(false);
      }
    };

    const handleScrollOrResize = () => setMenuOpen(false);

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  const priorityStyles = {
    High: "bg-red-500/15 text-red-500 dark:text-red-400 border-red-500/30",
    Medium:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    Low: "bg-blue-500/15 text-blue-600 dark:text-[#398BFA] border-blue-500/30",
  };

  return (
    <div
      ref={rowRef}
      onClick={() => setIsSelected((prev) => !prev)}
      className={`relative group flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50/70 dark:bg-[#0D101B] border transition cursor-pointer ${
        isSelected || menuOpen
          ? "border-blue-500 dark:border-[#7055F5] bg-blue-50/40 dark:bg-[#7055F5]/10 z-30"
          : "border-slate-200/80 dark:border-[#292F45] hover:border-blue-400 dark:hover:border-[#7055F5]/60"
      }`}
    >
      {/* Left: Selection Circle (visual selection only, no status mutation) + Task Details */}
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsSelected((prev) => !prev);
          }}
          aria-label="Select task"
          aria-pressed={isSelected}
          className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition cursor-pointer ${
            isSelected
              ? "bg-blue-600 dark:bg-[#7055F5] border-blue-600 dark:border-[#7055F5] shadow-sm shadow-[#7055F5]/40"
              : "bg-transparent border-slate-300 dark:border-[#A4ADC4]/50 hover:border-blue-500 dark:hover:border-[#7055F5]"
          }`}
        >
          {isSelected && (
            <span className="w-2 h-2 rounded-full bg-white block" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p
              className={`text-sm font-semibold truncate transition ${
                isCompleted
                  ? "line-through text-slate-400 dark:text-[#A4ADC4]/50"
                  : "text-slate-900 dark:text-[#F4F5FA]"
              }`}
            >
              {task.title}
            </p>

            {isCompleted && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-[#20C997] shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                Completed
              </span>
            )}
          </div>

          {task.description && (
            <p className="text-xs text-slate-500 dark:text-[#A4ADC4] truncate mt-0.5">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px]">
            <span
              className={`px-2 py-0.5 rounded-md border font-medium ${
                priorityStyles[task.priority] || priorityStyles.Medium
              }`}
            >
              {task.priority || "Medium"}
            </span>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-[#191E30] text-slate-600 dark:text-[#A4ADC4]">
              <Tag className="w-3 h-3" />
              {task.category || "General"}
            </span>

            {task.due_date && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${
                  overdue
                    ? "bg-red-500/15 text-red-500 dark:text-red-400 font-semibold"
                    : "bg-slate-200/70 dark:bg-[#191E30] text-slate-600 dark:text-[#A4ADC4]"
                }`}
              >
                <Calendar className="w-3 h-3" />
                {task.due_date.split(" ")[0]}
                {overdue ? " (Overdue)" : ""}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Action Menu Button */}
      <button
        ref={buttonRef}
        type="button"
        onClick={openMenu}
        aria-label="Task actions"
        className="p-2 rounded-lg text-slate-400 dark:text-[#A4ADC4] hover:text-slate-800 dark:hover:text-[#F4F5FA] hover:bg-slate-200/70 dark:hover:bg-[#191E30] transition cursor-pointer shrink-0"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {/* Portal Dropdown Menu (explicit status/edit/delete actions) */}
      {menuOpen &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: `${menuPos.top}px`, left: `${menuPos.left}px` }}
            onClick={(e) => e.stopPropagation()}
            className="fixed w-46 rounded-xl bg-white dark:bg-[#191E30] border border-slate-200 dark:border-[#292F45] shadow-2xl py-1 z-50"
          >
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onToggle && onToggle(task);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-[#F4F5FA] hover:bg-slate-100 dark:hover:bg-[#0D101B] transition cursor-pointer"
            >
              {isCompleted ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 text-[#398BFA]" />
                  <span>Mark as Incomplete</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#20C997]" />
                  <span>Mark as Completed</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onEdit && onEdit(task);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-[#F4F5FA] hover:bg-slate-100 dark:hover:bg-[#0D101B] transition cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5 text-[#7055F5]" />
              <span>Edit Task</span>
            </button>

            <div className="my-1 border-t border-slate-100 dark:border-[#292F45]" />

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDelete && onDelete(task.id);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-red-500 hover:bg-red-500/10 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Task</span>
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}