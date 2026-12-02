import React from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function AppLayout({
  children,
  searchQuery,
  setSearchQuery,
  activePage,
  onNavigate,
  onAddTask,
}) {
  return (
    <div className="flex h-screen bg-[#F8FAFC] dark:bg-[#0D101B] font-sans transition-colors duration-200">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        onAddTask={onAddTask}
      />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-[1400px] mx-auto">{children}</div>
        </div>
      </main>
    </div>
  );
}