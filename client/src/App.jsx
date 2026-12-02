import React, { useState } from "react";
import AppLayout from "./components/layout/AppLayout";
import DashboardView from "./components/dashboard/DashboardView";
import Settings from "./pages/Settings";

function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activePage, setActivePage] = useState("home");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleSidebarAddTask = () => {
    setActivePage("home");
    setIsAddModalOpen(true);
  };

  return (
    <AppLayout
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      activePage={activePage}
      onNavigate={setActivePage}
      onAddTask={handleSidebarAddTask}
    >
      {activePage === "settings" ? (
        <Settings />
      ) : (
        <DashboardView
          searchQuery={searchQuery}
          isAddModalOpen={isAddModalOpen}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onCloseAddModal={() => setIsAddModalOpen(false)}
        />
      )}
    </AppLayout>
  );
}

export default App;