import { useState } from "react";
import {
  LayoutDashboard,
  FileSearch,
  CreditCard,
  Zap,
  BarChart3,
  Settings,
  ChevronRight,
  Hexagon,
} from "lucide-react";

type Page = "dashboard" | "analyzer" | "scorecard" | "stress" | "performance" | "settings";

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
  { id: "analyzer", label: "Loan Applicant Analyzer", icon: <FileSearch size={18} /> },
  { id: "scorecard", label: "Credit Scorecard", icon: <CreditCard size={18} /> },
  { id: "stress", label: "Stress Testing", icon: <Zap size={18} /> },
  { id: "performance", label: "Model Performance", icon: <BarChart3 size={18} /> },
  { id: "settings", label: "Settings", icon: <Settings size={18} /> },
];

export function Sidebar({ activePage, onNavigate }: SidebarProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div
      className="flex flex-col h-full transition-all duration-300 border-r"
      style={{
        width: expanded ? 220 : 64,
        backgroundColor: "#0D1321",
        borderColor: "#1E2A3A",
        fontFamily: "DM Sans, sans-serif",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-5 border-b cursor-pointer select-none"
        style={{ borderColor: "#1E2A3A" }}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-shrink-0 relative">
          <Hexagon size={28} style={{ color: "#00D4FF" }} fill="#00D4FF22" strokeWidth={1.5} />
          <span
            className="absolute inset-0 flex items-center justify-center"
            style={{ fontSize: 10, fontWeight: 700, color: "#00D4FF", fontFamily: "IBM Plex Mono" }}
          >
            RL
          </span>
        </div>
        {expanded && (
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "#F1F5F9",
              fontFamily: "IBM Plex Mono, monospace",
              letterSpacing: "0.05em",
            }}
          >
            RiskLens
          </span>
        )}
        {expanded && (
          <ChevronRight
            size={14}
            style={{ marginLeft: "auto", color: "#64748B", transform: "rotate(180deg)" }}
          />
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-4 overflow-hidden">
        {navItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="w-full flex items-center gap-3 px-4 py-2.5 transition-all duration-150 relative group"
              style={{
                backgroundColor: isActive ? "#00D4FF15" : "transparent",
                color: isActive ? "#00D4FF" : "#64748B",
                fontFamily: "DM Sans, sans-serif",
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                textAlign: "left",
                borderLeft: isActive ? "2px solid #00D4FF" : "2px solid transparent",
              }}
              title={!expanded ? item.label : undefined}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {expanded && (
                <span className="truncate">{item.label}</span>
              )}
              {!expanded && (
                <div
                  className="absolute left-16 z-50 px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap"
                  style={{ backgroundColor: "#1E2A3A", color: "#F1F5F9", fontSize: 12 }}
                >
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* User */}
      <div
        className="flex items-center gap-3 px-4 py-4 border-t"
        style={{ borderColor: "#1E2A3A" }}
      >
        <div
          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
          style={{ backgroundColor: "#00D4FF22", color: "#00D4FF", fontSize: 12, fontWeight: 700 }}
        >
          SR
        </div>
        {expanded && (
          <div className="overflow-hidden">
            <div style={{ fontSize: 12, fontWeight: 600, color: "#F1F5F9" }}>Senior Analyst</div>
            <div
              className="rounded px-1.5 py-0.5 inline-block mt-0.5"
              style={{ backgroundColor: "#00D4FF22", color: "#00D4FF", fontSize: 10, fontFamily: "IBM Plex Mono" }}
            >
              Risk Analyst
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
