import React from "react";
import {
  Home,
  CheckCircle,
  Plus,
  Calendar as CalendarIcon,
  Settings,
  CheckCircle2,
  LogOut,
  Rocket,
} from "lucide-react";

export default function Sidebar({ activePage, onNavigate, onAddTask }) {
  const navButtonClass = (page) =>
    `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
      activePage === page
        ? "bg-[#7055F5] text-white shadow-lg shadow-[#7055F5]/25"
        : "text-slate-300 dark:text-[#A4ADC4] hover:bg-slate-800 dark:hover:bg-[#191E30] hover:text-white dark:hover:text-[#F4F5FA]"
    }`;

  return (
    <aside className="w-64 bg-[#111827] dark:bg-[#151A2B] border-r border-transparent dark:border-[#292F45] text-slate-300 dark:text-[#A4ADC4] flex flex-col hidden md:flex shrink-0 transition-colors">
      <div className="h-16 flex items-center px-6 gap-3">
        <div className="w-8 h-8 bg-blue-500 dark:bg-[#7055F5] rounded-full flex items-center justify-center shadow-md shadow-[#7055F5]/30">
          <CheckCircle2 className="w-5 h-5 text-white" />
        </div>
        <span className="text-white dark:text-[#F4F5FA] font-semibold text-lg tracking-wide">
          TaskManager
        </span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1.5">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className={navButtonClass("home")}
        >
          <Home className="w-5 h-5" />
          <span className="font-medium text-sm">Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-300 dark:text-[#A4ADC4] hover:bg-slate-800 dark:hover:bg-[#191E30] hover:text-white dark:hover:text-[#F4F5FA] rounded-xl transition"
        >
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium text-sm">My Tasks</span>
        </button>

        <button
          type="button"
          onClick={onAddTask}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-300 dark:text-[#A4ADC4] hover:bg-slate-800 dark:hover:bg-[#191E30] hover:text-white dark:hover:text-[#F4F5FA] rounded-xl transition"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium text-sm">Add Task</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-300 dark:text-[#A4ADC4] hover:bg-slate-800 dark:hover:bg-[#191E30] hover:text-white dark:hover:text-[#F4F5FA] rounded-xl transition"
        >
          <CalendarIcon className="w-5 h-5" />
          <span className="font-medium text-sm">Calendar</span>
        </button>
      </nav>

      <div className="px-4 py-2 space-y-3">
        <button
          type="button"
          onClick={() => onNavigate("settings")}
          className={navButtonClass("settings")}
        >
          <Settings className="w-5 h-5" />
          <span className="font-medium text-sm">Settings</span>
        </button>

        <div className="p-4 rounded-2xl bg-slate-800/60 dark:bg-gradient-to-br dark:from-[#191E30] dark:to-[#221D42] border border-slate-700/50 dark:border-[#292F45] text-center">
          <div className="w-9 h-9 mx-auto mb-2 rounded-xl bg-[#7055F5]/20 flex items-center justify-center">
            <Rocket className="w-5 h-5 text-[#7055F5]" />
          </div>
          <p className="text-xs font-bold text-white dark:text-[#F4F5FA]">
            Stay Productive!
          </p>
          <p className="text-[11px] text-slate-400 dark:text-[#A4ADC4] mt-0.5">
            You're doing great!
          </p>
        </div>
      </div>

      <div className="p-4 mt-2 border-t border-slate-800 dark:border-[#292F45]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="https://i.pravatar.cc/150?img=11"
              alt="User"
              className="w-10 h-10 rounded-full border-2 border-slate-700 dark:border-[#292F45]"
            />
            <div>
              <p className="text-sm font-medium text-white dark:text-[#F4F5FA]">
                sahand
              </p>
              <p className="text-xs text-slate-400 dark:text-[#A4ADC4]">
                sahand@example.com
              </p>
            </div>
          </div>
          <LogOut className="w-4 h-4 text-slate-400 dark:text-[#A4ADC4] cursor-pointer hover:text-white dark:hover:text-[#F4F5FA]" />
        </div>
      </div>
    </aside>
  );
}