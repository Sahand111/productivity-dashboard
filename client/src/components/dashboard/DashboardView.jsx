import React, { useState, useMemo } from "react";
import {
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  List,
  SlidersHorizontal,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Loader2,
  X,
} from "lucide-react";
import { useTasks } from "../../hooks/useTasks";
import { useCategories } from "../../hooks/useCategories";
import { useTheme } from "../../context/ThemeContext";
import {
  isTaskOverdue,
  sortTasks,
  getTodayISO,
  formatDate,
} from "../../utils/taskHelpers";
import TaskItem from "./TaskItem";
import AddTaskModal from "./AddTaskModal";
import FilterWidget from "./FilterWidget";
import CategoryFilterWidget from "./CategoryFilterWidget";

export default function DashboardView({
  searchQuery = "",
  isAddModalOpen = false,
  onOpenAddModal,
  onCloseAddModal,
}) {
  const {
    tasks,
    loading,
    error,
    fetchTasks,
    toggleComplete,
    removeTask,
    addTask,
    editTask,
  } = useTasks();

  const { categories, addCategory, removeCategory } = useCategories();
  const { darkMode } = useTheme();

  const [activeTab, setActiveTab] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("dueDate");
  const [selectedDate, setSelectedDate] = useState(null);

  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const tasksByDate = useMemo(() => {
    const map = {};
    tasks.forEach((task) => {
      if (task.due_date) {
        const key = task.due_date.split(" ")[0];
        if (!map[key]) map[key] = [];
        map[key].push(task);
      }
    });
    return map;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        (task.title || "").toLowerCase().includes(query) ||
        (task.description || "").toLowerCase().includes(query) ||
        (task.category || "").toLowerCase().includes(query);
      if (!matchesSearch) return false;

      if (priorityFilter !== "All" && task.priority !== priorityFilter) {
        return false;
      }

      const taskCategory = task.category || "General";
      if (categoryFilter !== "All" && taskCategory !== categoryFilter) {
        return false;
      }

      if (selectedDate) {
        const taskDate = task.due_date ? task.due_date.split(" ")[0] : null;
        if (taskDate !== selectedDate) return false;
      }

      if (activeTab === "pending") return task.status !== "Completed";
      if (activeTab === "completed") return task.status === "Completed";
      if (activeTab === "overdue") return isTaskOverdue(task);

      return true;
    });

    return sortTasks(filtered, sortBy);
  }, [
    tasks,
    searchQuery,
    priorityFilter,
    categoryFilter,
    selectedDate,
    activeTab,
    sortBy,
  ]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const overdue = tasks.filter(isTaskOverdue).length;
    const inProgress = Math.max(0, total - completed - overdue);
    const completionPct =
      total === 0 ? 0 : Math.round((completed / total) * 100);

    const completedStop = total === 0 ? 0 : (completed / total) * 100;
    const inProgressStop =
      total === 0 ? 0 : completedStop + (inProgress / total) * 100;
    const overdueStop =
      total === 0 ? 0 : inProgressStop + (overdue / total) * 100;

    const emptyTrack = darkMode ? "#292F45" : "#F1F5F9";
    const greenHex = darkMode ? "#20C997" : "#10B981";
    const blueHex = darkMode ? "#398BFA" : "#3B82F6";

    const donutGradient =
      total === 0
        ? `conic-gradient(${emptyTrack} 0% 100%)`
        : `conic-gradient(
            ${greenHex} 0% ${completedStop}%,
            ${blueHex} ${completedStop}% ${inProgressStop}%,
            #EF4444 ${inProgressStop}% ${overdueStop}%,
            ${emptyTrack} ${overdueStop}% 100%
          )`;

    return {
      total,
      completed,
      pending: total - completed,
      inProgress,
      overdue,
      completionPct,
      donutGradient,
    };
  }, [tasks, darkMode]);

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    if (onOpenAddModal) onOpenAddModal();
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    if (onOpenAddModal) onOpenAddModal();
  };

  const handleModalSubmit = async (formData) => {
    setIsSubmitting(true);
    let success = false;
    if (editingTask) {
      success = await editTask(editingTask.id, formData);
    } else {
      success = await addTask(formData);
    }
    setIsSubmitting(false);
    return success;
  };

  const handleSelectDate = (isoDate) => {
    setSelectedDate((prev) => (prev === isoDate ? null : isoDate));
  };

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-[#F4F5FA] mb-1">
            Good evening, Sahand!
          </h1>
          <p className="text-slate-500 dark:text-[#A4ADC4] text-sm">
            Here's your productivity overview for today.
          </p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7055F5] dark:hover:bg-[#5E43E8] text-white text-sm font-medium rounded-xl shadow-lg shadow-blue-600/20 dark:shadow-[#7055F5]/25 transition"
        >
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#F0F4FF] dark:bg-[#191E30] border border-transparent dark:border-[#292F45] p-5 rounded-2xl flex items-center gap-4 transition-colors">
              <div className="w-11 h-11 rounded-full bg-blue-100 dark:bg-[#7055F5]/20 flex items-center justify-center shrink-0">
                <List className="w-5 h-5 text-blue-600 dark:text-[#7055F5]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-[#F4F5FA]">
                  {stats.total}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-[#A4ADC4]">
                  Total Tasks
                </p>
              </div>
            </div>

            <div className="bg-[#F0FDF4] dark:bg-[#191E30] border border-transparent dark:border-[#292F45] p-5 rounded-2xl flex items-center gap-4 transition-colors">
              <div className="w-11 h-11 rounded-full bg-emerald-100 dark:bg-[#20C997]/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#20C997]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-[#F4F5FA]">
                  {stats.completed}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-[#A4ADC4]">
                  Completed
                </p>
              </div>
            </div>

            <div className="bg-[#FFFBEB] dark:bg-[#191E30] border border-transparent dark:border-[#292F45] p-5 rounded-2xl flex items-center gap-4 transition-colors">
              <div className="w-11 h-11 rounded-full bg-amber-100 dark:bg-[#398BFA]/20 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-amber-600 dark:text-[#398BFA]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-[#F4F5FA]">
                  {stats.inProgress}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-[#A4ADC4]">
                  In Progress
                </p>
              </div>
            </div>

            <div className="bg-[#FEF2F2] dark:bg-[#191E30] border border-transparent dark:border-[#292F45] p-5 rounded-2xl flex items-center gap-4 transition-colors">
              <div className="w-11 h-11 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-[#F4F5FA]">
                  {stats.overdue}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-[#A4ADC4]">
                  Overdue
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#191E30] rounded-2xl border border-slate-200 dark:border-[#292F45] shadow-sm overflow-hidden transition-colors">
            <div className="p-4 border-b border-slate-100 dark:border-[#292F45] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 dark:bg-[#0D101B] rounded-xl overflow-x-auto">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
                    activeTab === "all"
                      ? "bg-white dark:bg-[#7055F5] text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-[#A4ADC4] hover:text-slate-700 dark:hover:text-[#F4F5FA]"
                  }`}
                >
                  All ({stats.total})
                </button>
                <button
                  onClick={() => setActiveTab("pending")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
                    activeTab === "pending"
                      ? "bg-white dark:bg-[#7055F5] text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-[#A4ADC4] hover:text-slate-700 dark:hover:text-[#F4F5FA]"
                  }`}
                >
                  Active ({stats.pending})
                </button>
                <button
                  onClick={() => setActiveTab("completed")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
                    activeTab === "completed"
                      ? "bg-white dark:bg-[#7055F5] text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-[#A4ADC4] hover:text-slate-700 dark:hover:text-[#F4F5FA]"
                  }`}
                >
                  Completed ({stats.completed})
                </button>
                <button
                  onClick={() => setActiveTab("overdue")}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
                    activeTab === "overdue"
                      ? "bg-white dark:bg-[#7055F5] text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-[#A4ADC4] hover:text-slate-700 dark:hover:text-[#F4F5FA]"
                  }`}
                >
                  Overdue ({stats.overdue})
                </button>
              </div>

              <div className="relative flex items-center">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-white dark:bg-[#0D101B] border border-slate-200 dark:border-[#292F45] rounded-lg pl-3 pr-8 py-1.5 text-xs font-medium text-slate-600 dark:text-[#A4ADC4] hover:border-slate-300 dark:hover:border-[#7055F5] focus:outline-none focus:ring-2 focus:ring-[#7055F5]/20 cursor-pointer"
                >
                  <option value="dueDate">Sort by: Due Date</option>
                  <option value="priority">Sort by: Priority</option>
                  <option value="created">Sort by: Newest</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 dark:text-[#A4ADC4] absolute right-2.5 pointer-events-none" />
              </div>
            </div>

            {selectedDate && (
              <div className="px-5 py-2.5 bg-blue-50/70 dark:bg-[#7055F5]/15 border-b border-blue-100 dark:border-[#292F45] flex items-center justify-between text-xs">
                <span className="text-blue-700 dark:text-[#F4F5FA] font-medium">
                  Showing tasks due on{" "}
                  <strong>{formatDate(selectedDate)}</strong>
                </span>
                <button
                  onClick={() => setSelectedDate(null)}
                  className="flex items-center gap-1 text-blue-600 dark:text-[#7055F5] hover:opacity-80 font-semibold"
                >
                  <X className="w-3.5 h-3.5" /> Clear date
                </button>
              </div>
            )}

            <div className="divide-y divide-slate-100 dark:divide-[#292F45]">
              {loading ? (
                <div className="p-10 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600 dark:text-[#7055F5]" />
                </div>
              ) : error ? (
                <div className="p-10 text-center">
                  <p className="text-red-600 dark:text-red-400 font-medium mb-2">
                    {error}
                  </p>
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="p-10 text-center text-slate-500 dark:text-[#A4ADC4] text-sm">
                  No tasks match your filters.
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={toggleComplete}
                    onEdit={handleOpenEditModal}
                    onDelete={removeTask}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-[#191E30] p-6 rounded-2xl border border-slate-200 dark:border-[#292F45] shadow-sm transition-colors">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-1.5 bg-slate-100 dark:bg-[#0D101B] rounded-lg">
                <SlidersHorizontal className="w-4 h-4 text-slate-600 dark:text-[#7055F5]" />
              </div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-[#F4F5FA]">
                Progress
              </h2>
            </div>

            <div className="flex items-center gap-6">
              <div
                className="relative w-24 h-24 rounded-full shrink-0"
                style={{ background: stats.donutGradient }}
              >
                <div className="absolute inset-2 bg-white dark:bg-[#191E30] rounded-full flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-slate-900 dark:text-[#F4F5FA]">
                    {stats.completionPct}%
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-[#A4ADC4] font-medium">
                    Completed
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-[#20C997]" />
                    <span className="text-slate-600 dark:text-[#A4ADC4] font-medium">
                      Completed
                    </span>
                  </div>
                  <span className="font-bold text-slate-800 dark:text-[#F4F5FA]">
                    {stats.completed}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500 dark:bg-[#398BFA]" />
                    <span className="text-slate-600 dark:text-[#A4ADC4] font-medium">
                      In Progress
                    </span>
                  </div>
                  <span className="font-bold text-slate-800 dark:text-[#F4F5FA]">
                    {stats.inProgress}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-slate-600 dark:text-[#A4ADC4] font-medium">
                      Overdue
                    </span>
                  </div>
                  <span className="font-bold text-slate-800 dark:text-[#F4F5FA]">
                    {stats.overdue}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 dark:border-[#292F45]">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-[#7055F5]" />
                    <span className="text-slate-600 dark:text-[#A4ADC4] font-medium">
                      Total
                    </span>
                  </div>
                  <span className="font-bold text-slate-800 dark:text-[#F4F5FA]">
                    {stats.total}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <CalendarWidget
            tasksByDate={tasksByDate}
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
          />

          <FilterWidget
            title="Filter by Priority"
            icon="flag"
            selectedValue={priorityFilter}
            onChange={setPriorityFilter}
            options={[
              { label: "All Priorities", value: "All" },
              { label: "High", value: "High" },
              { label: "Medium", value: "Medium" },
              { label: "Low", value: "Low" },
            ]}
          />

          <CategoryFilterWidget
            categories={categories}
            tasks={tasks}
            selectedCategory={categoryFilter}
            onSelectCategory={setCategoryFilter}
            onAddCategory={addCategory}
            onDeleteCategory={async (id) => {
              const ok = await removeCategory(id);
              if (ok) fetchTasks();
              return ok;
            }}
          />

          <div className="bg-white dark:bg-[#191E30] p-6 rounded-2xl border border-slate-200 dark:border-[#292F45] shadow-sm relative overflow-hidden transition-colors">
            <div className="relative z-10">
              <h3 className="text-sm font-bold text-slate-800 dark:text-[#F4F5FA] mb-1 flex items-center gap-2">
                <span className="text-xl">🏆</span> Small steps make big
                progress!
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#A4ADC4]">
                Keep going, you're doing great!
              </p>
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-50 dark:bg-[#7055F5]/20 rounded-full opacity-50 blur-xl" />
          </div>
        </div>
      </div>

      <AddTaskModal
        isOpen={isAddModalOpen}
        onClose={() => {
          if (onCloseAddModal) onCloseAddModal();
          setEditingTask(null);
        }}
        onSubmit={handleModalSubmit}
        isSubmitting={isSubmitting}
        initialTask={editingTask}
        availableCategories={categories.map((c) => c.name)}
        onCreateCategory={addCategory}
      />
    </>
  );
}

function CalendarWidget({ tasksByDate, selectedDate, onSelectDate }) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const todayISO = getTodayISO();
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const calendarCells = useMemo(() => {
    const cells = [];

    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const d = new Date(year, month - 1, dayNum);
      cells.push({
        day: dayNum,
        iso: formatLocalISO(d),
        isCurrentMonth: false,
      });
    }

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const d = new Date(year, month, dayNum);
      cells.push({
        day: dayNum,
        iso: formatLocalISO(d),
        isCurrentMonth: true,
      });
    }

    const remaining = (7 - (cells.length % 7)) % 7;
    for (let dayNum = 1; dayNum <= remaining; dayNum++) {
      const d = new Date(year, month + 1, dayNum);
      cells.push({
        day: dayNum,
        iso: formatLocalISO(d),
        isCurrentMonth: false,
      });
    }

    return cells;
  }, [year, month, firstDayOfWeek, daysInMonth, daysInPrevMonth]);

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const monthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="bg-white dark:bg-[#191E30] p-6 rounded-2xl border border-slate-200 dark:border-[#292F45] shadow-sm transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-slate-600 dark:text-[#7055F5]" />
          <h2 className="text-sm font-bold text-slate-800 dark:text-[#F4F5FA]">
            {monthLabel}
          </h2>
        </div>
        <div className="flex gap-1">
          <button
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="p-1 hover:bg-slate-100 dark:hover:bg-[#0D101B] rounded text-slate-500 dark:text-[#A4ADC4] transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNextMonth}
            aria-label="Next month"
            className="p-1 hover:bg-slate-100 dark:hover:bg-[#0D101B] rounded text-slate-500 dark:text-[#A4ADC4] transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="text-[10px] font-bold text-slate-400 dark:text-[#A4ADC4] uppercase"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {calendarCells.map((cell) => {
          const isToday = cell.iso === todayISO;
          const isSelected = cell.iso === selectedDate;
          const hasTasks = Boolean(tasksByDate[cell.iso]?.length);

          return (
            <div key={cell.iso} className="py-0.5 flex justify-center">
              <button
                type="button"
                onClick={() => onSelectDate(cell.iso)}
                className={`relative w-8 h-8 flex items-center justify-center rounded-full transition ${
                  isSelected
                    ? "bg-blue-600 dark:bg-[#7055F5] text-white font-bold shadow-md shadow-[#7055F5]/30"
                    : isToday
                    ? "bg-red-100 dark:bg-[#7055F5]/20 text-red-600 dark:text-[#7055F5] font-bold ring-1 ring-red-200 dark:ring-[#7055F5]/50"
                    : cell.isCurrentMonth
                    ? "text-slate-700 dark:text-[#F4F5FA] hover:bg-slate-100 dark:hover:bg-[#0D101B]"
                    : "text-slate-300 dark:text-[#A4ADC4]/30 hover:bg-slate-50 dark:hover:bg-[#0D101B]/50"
                }`}
              >
                {cell.day}
                {hasTasks && (
                  <span
                    className={`absolute bottom-1 w-1 h-1 rounded-full ${
                      isSelected
                        ? "bg-white"
                        : "bg-blue-500 dark:bg-[#7055F5]"
                    }`}
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatLocalISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}