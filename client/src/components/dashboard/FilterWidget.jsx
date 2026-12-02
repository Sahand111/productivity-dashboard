import React from "react";
import { Flag, CheckCircle, Tag } from "lucide-react";

export default function FilterWidget({
  title,
  icon,
  options,
  selectedValue,
  onChange,
}) {
  const IconComponent =
    icon === "flag" ? Flag : icon === "check" ? CheckCircle : Tag;

  const getDotColors = (value) => {
    if (value === "All" || value === "all") {
      return {
        border: "border-blue-500 dark:border-[#7055F5]",
        bg: "bg-blue-500 dark:bg-[#7055F5]",
      };
    }
    if (value === "High" || value === "overdue") {
      return { border: "border-red-500", bg: "bg-red-500" };
    }
    if (value === "Medium" || value === "pending") {
      return { border: "border-amber-500", bg: "bg-amber-500" };
    }
    if (value === "Low" || value === "completed") {
      return {
        border: "border-emerald-500 dark:border-[#20C997]",
        bg: "bg-emerald-500 dark:bg-[#20C997]",
      };
    }
    return {
      border: "border-indigo-500 dark:border-[#398BFA]",
      bg: "bg-indigo-500 dark:bg-[#398BFA]",
    };
  };

  return (
    <div className="bg-white dark:bg-[#191E30] p-6 rounded-2xl border border-slate-200 dark:border-[#292F45] shadow-sm transition-colors">
      <div className="flex items-center gap-2 mb-4">
        <IconComponent className="w-4 h-4 text-slate-600 dark:text-[#7055F5]" />
        <h2 className="text-sm font-bold text-slate-800 dark:text-[#F4F5FA]">
          {title}
        </h2>
      </div>

      <div className="space-y-3">
        {options.map((option) => {
          const colors = getDotColors(option.value);
          const isSelected = selectedValue === option.value;

          return (
            <label
              key={option.value}
              className="flex items-center justify-between cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full border-2 ${colors.border} flex items-center justify-center`}
                >
                  {isSelected && (
                    <div className={`w-1.5 h-1.5 rounded-full ${colors.bg}`} />
                  )}
                </div>
                <span
                  className={`text-sm ${
                    isSelected
                      ? "text-slate-900 dark:text-[#F4F5FA] font-medium"
                      : "text-slate-500 dark:text-[#A4ADC4] group-hover:text-slate-700 dark:group-hover:text-[#F4F5FA]"
                  }`}
                >
                  {option.label}
                </span>
              </div>

              {option.count !== undefined && (
                <span className="text-xs font-medium text-slate-400 dark:text-[#A4ADC4]">
                  {option.count}
                </span>
              )}

              <input
                type="radio"
                name={title}
                value={option.value}
                checked={isSelected}
                onChange={(e) => onChange(e.target.value)}
                className="hidden"
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}