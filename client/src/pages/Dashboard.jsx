import React, { useState } from "react";
import AppLayout from "../components/layout/AppLayout";
import DashboardView from "../components/dashboard/DashboardView";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <AppLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <DashboardView searchQuery={searchQuery} />
    </AppLayout>
  );
}