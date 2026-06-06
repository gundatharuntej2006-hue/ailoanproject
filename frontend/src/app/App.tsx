import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { LoanAnalyzer } from "./components/LoanAnalyzer";
import { StressTesting } from "./components/StressTesting";
import { ModelPerformance } from "./components/ModelPerformance";

// MARKER-MAKE-KIT-INVOKED

type Page = "dashboard" | "analyzer" | "scorecard" | "stress" | "performance" | "settings";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center h-full" style={{ fontFamily: "IBM Plex Mono, monospace", color: "#64748B" }}>
      <div className="text-center">
        <div style={{ fontSize: 40, opacity: 0.3, marginBottom: 12 }}>🚧</div>
        <div style={{ fontSize: 16, color: "#F1F5F9" }}>{title}</div>
        <div style={{ fontSize: 12, marginTop: 6 }}>Coming soon</div>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ backgroundColor: "#0A0E1A", fontFamily: "DM Sans, sans-serif" }}
    >
      <Sidebar activePage={page} onNavigate={setPage} />
      <main className="flex-1 overflow-hidden">
        {page === "dashboard" && <Dashboard />}
        {page === "analyzer" && <LoanAnalyzer />}
        {page === "scorecard" && <PlaceholderPage title="Credit Scorecard" />}
        {page === "stress" && <StressTesting />}
        {page === "performance" && <ModelPerformance />}
        {page === "settings" && <PlaceholderPage title="Settings" />}
      </main>
    </div>
  );
}
