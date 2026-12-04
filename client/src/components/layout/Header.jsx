import React from "react";
import { Search, X, Bell, Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function Header({ searchQuery, setSearchQuery }) {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <header className="h-16 bg-white dark:bg-[#0D101B] border-b border-slate-200 dark:border-[#292F45] px-8 flex items-center justify-between shrink-0 transition-colors">
      <div className="relative w-full max-w-md">
        <Search className="w-4 h-4 text-slate-400 dark:text-[#A4ADC4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title..."
          className="w-full pl-10 pr-9 py-2 bg-slate-100/80 dark:bg-[#191E30] border border-transparent dark:border-[#292F45] rounded-xl text-sm text-slate-800 dark:text-[#F4F5FA] placeholder:text-slate-400 dark:placeholder:text-[#A4ADC4] focus:outline-none focus:ring-2 focus:ring-[#7055F5]/40 focus:border-[#7055F5] transition"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 dark:text-[#A4ADC4] hover:text-slate-700 dark:hover:text-[#F4F5FA] transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className={`w-12 h-6 rounded-full p-0.5 flex items-center transition-colors border ${
            darkMode
              ? "bg-[#191E30] border-[#7055F5]/60 justify-end"
              : "bg-slate-200 border-slate-300 justify-start"
          }`}
        >
          <span
            className={`w-5 h-5 rounded-full flex items-center justify-center transition ${
              darkMode
                ? "bg-[#7055F5] text-white"
                : "bg-white text-amber-500 shadow-sm"
            }`}
          >
            {darkMode ? (
              <Moon className="w-3 h-3" />
            ) : (
              <Sun className="w-3 h-3" />
            )}
          </span>
        </button>

        <button
          type="button"
          className="relative p-2 text-slate-500 dark:text-[#A4ADC4] hover:bg-slate-100 dark:hover:bg-[#191E30] rounded-full transition"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="w-9 h-9 rounded-full bg-blue-600 dark:bg-[#398BFA] text-white font-semibold text-xs flex items-center justify-center shadow-sm">
          SA
        </div>
      </div>
    </header>
  );
}