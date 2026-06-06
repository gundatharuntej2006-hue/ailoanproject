import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const CYAN = "#00D4FF";
const AMBER = "#F59E0B";
const GREEN = "#10B981";
const RED = "#EF4444";
const SURFACE = "#111827";
const BORDER = "#1E2A3A";
const TEXT_PRIMARY = "#F1F5F9";
const TEXT_MUTED = "#64748B";

const scenarios = [
  { id: 0, label: "Baseline", icon: "🏦", desc: "No changes — current conditions", durationMult: 1.0, amountMult: 1.0, color: GREEN },
  { id: 1, label: "Mild Recession", icon: "🌧️", desc: "Duration ×1.2, Amount ×1.1", durationMult: 1.2, amountMult: 1.1, color: CYAN },
  { id: 2, label: "Severe Recession", icon: "⛈️", desc: "Duration ×1.5, Amount ×1.3", durationMult: 1.5, amountMult: 1.3, color: AMBER },
  { id: 3, label: "Systemic Crisis", icon: "💥", desc: "Duration ×2.0, Amount ×1.6", durationMult: 2.0, amountMult: 1.6, color: RED },
];

const baseApplicants = [
  { id: "APP-2841", basePD: 8.2, baseEL: 462, baseScore: 621, baseDec: "APPROVED" },
  { id: "APP-2840", basePD: 23.4, baseEL: 1123, baseScore: 541, baseDec: "APPROVED" },
  { id: "APP-2839", basePD: 31.1, baseEL: 1089, baseScore: 492, baseDec: "REVIEW" },
  { id: "APP-2838", basePD: 45.2, baseEL: 6509, baseScore: 378, baseDec: "REJECTED" },
  { id: "APP-2837", basePD: 12.1, baseEL: 403, baseScore: 688, baseDec: "APPROVED" },
  { id: "APP-2836", basePD: 28.7, baseEL: 2610, baseScore: 503, baseDec: "REVIEW" },
];

function stressPD(basePD: number, dMult: number, aMult: number) {
  return Math.min(95, basePD * dMult * aMult * 0.85);
}

function stressEL(baseEL: number, dMult: number, aMult: number) {
  return baseEL * dMult * aMult;
}

function getDecision(pd: number): string {
  const odds = (100 - pd) / pd;
  const score = 487.12 + 28.85 * Math.log(odds);
  if (score >= 512) return "APPROVED";
  if (score >= 475) return "REVIEW";
  return "REJECTED";
}

function DecisionPill({ d, small }: { d: string; small?: boolean }) {
  const map: Record<string, { bg: string; color: string }> = {
    APPROVED: { bg: "#10B98122", color: GREEN },
    REVIEW: { bg: "#F59E0B22", color: AMBER },
    REJECTED: { bg: "#EF444422", color: RED },
  };
  const s = map[d] || map.APPROVED;
  return (
    <span className="rounded px-1.5 py-0.5" style={{ backgroundColor: s.bg, color: s.color, fontSize: small ? 9 : 10, fontFamily: "IBM Plex Mono", fontWeight: 700, letterSpacing: "0.04em" }}>
      {d}
    </span>
  );
}

const chartColors = [GREEN, CYAN, AMBER, RED];

export function StressTesting() {
  const [selected, setSelected] = useState(0);
  const [hasRun, setHasRun] = useState(false);
  const [apiData, setApiData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const sc = scenarios[selected];

  // Fallback calculations
  const fallbackAvgPDBaseline = baseApplicants.reduce((s, a) => s + a.basePD, 0) / baseApplicants.length;
  const fallbackAvgPDStressed = baseApplicants.reduce((s, a) => s + stressPD(a.basePD, sc.durationMult, sc.amountMult), 0) / baseApplicants.length;
  const fallbackTotalELBaseline = baseApplicants.reduce((s, a) => s + a.baseEL, 0);
  const fallbackTotalELStressed = baseApplicants.reduce((s, a) => s + stressEL(a.baseEL, sc.durationMult, sc.amountMult), 0);

  const fallbackRejectRateBaseline = baseApplicants.filter(a => a.baseDec === "REJECTED").length / baseApplicants.length * 100;
  const fallbackRejectRateStressed = baseApplicants.filter(a => {
    const sPD = stressPD(a.basePD, sc.durationMult, sc.amountMult);
    return getDecision(sPD) === "REJECTED";
  }).length / baseApplicants.length * 100;

  const fallbackStressedApps = baseApplicants.map(a => {
    const sPD = stressPD(a.basePD, sc.durationMult, sc.amountMult);
    const sEL = stressEL(a.baseEL, sc.durationMult, sc.amountMult);
    const sDec = getDecision(sPD);
    const flipped = sDec !== a.baseDec;
    return { ...a, sPD, sEL, sDec, flipped };
  });

  // Decide source
  const avgPDBaseline = apiData ? apiData.avg_pd_baseline : fallbackAvgPDBaseline;
  const avgPDStressed = apiData ? apiData.avg_pd_stressed : fallbackAvgPDStressed;
  const totalELBaseline = apiData ? apiData.total_el_baseline : fallbackTotalELBaseline;
  const totalELStressed = apiData ? apiData.total_el_stressed : fallbackTotalELStressed;
  const rejectRateBaseline = apiData ? apiData.reject_rate_baseline : fallbackRejectRateBaseline;
  const rejectRateStressed = apiData ? apiData.reject_rate_stressed : fallbackRejectRateStressed;
  const stressedApps = apiData ? apiData.stressed_apps : fallbackStressedApps;

  const barData = scenarios.map((s, i) => {
    let totalEL = baseApplicants.reduce((sum, a) => sum + stressEL(a.baseEL, s.durationMult, s.amountMult), 0);
    if (apiData) {
      if (i === 0) totalEL = apiData.total_el_baseline;
      else if (i === selected) totalEL = apiData.total_el_stressed;
      else totalEL = apiData.total_el_baseline * s.durationMult * s.amountMult * 0.9; // estimate others
    }
    return { name: s.label, EL: Math.round(totalEL), color: chartColors[i] };
  });

  function triggerStressTest() {
    setLoading(true);
    fetch(`http://127.0.0.1:8000/api/stress-test?duration_shock=${sc.durationMult}&amount_shock=${sc.amountMult}`)
      .then(res => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then(resData => {
        setApiData(resData);
        setHasRun(true);
        setLoading(false);
      })
      .catch(err => {
        console.warn("FastAPI backend not running or error, running static stress test instead.", err);
        setApiData(null);
        setHasRun(true);
        setLoading(false);
      });
  }

  return (
    <div className="flex flex-col gap-6 p-6 overflow-y-auto h-full" style={{ fontFamily: "DM Sans, sans-serif" }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: "IBM Plex Mono, monospace" }}>
          Stress Testing Simulator
        </h1>
        <p style={{ fontSize: 13, color: TEXT_MUTED, marginTop: 2 }}>Simulate macroeconomic shocks on portfolio risk metrics</p>
      </div>

      {/* Scenario Cards */}
      <div className="grid grid-cols-4 gap-3">
        {scenarios.map((s) => {
          const isActive = selected === s.id;
          return (
            <button
              key={s.id}
              onClick={() => { setSelected(s.id); setHasRun(false); }}
              className="rounded-lg p-4 text-left transition-all"
              style={{
                backgroundColor: isActive ? `${s.color}11` : SURFACE,
                border: `1px solid ${isActive ? s.color : BORDER}`,
                boxShadow: isActive ? `0 0 16px ${s.color}33` : "none",
              }}
            >
              <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: isActive ? s.color : TEXT_PRIMARY, fontFamily: "IBM Plex Mono", marginBottom: 4 }}>
                {s.label}
              </div>
              <div style={{ fontSize: 11, color: TEXT_MUTED, fontFamily: "DM Sans" }}>{s.desc}</div>
            </button>
          );
        })}
      </div>

      <button
        onClick={triggerStressTest}
        disabled={loading}
        className="w-full py-3 rounded-lg flex items-center justify-center gap-2 transition-all"
        style={{
          background: loading ? "#4B5563" : `linear-gradient(135deg, #F59E0B, #D97706)`,
          color: "#0A0E1A",
          fontFamily: "IBM Plex Mono, monospace",
          fontWeight: 700,
          fontSize: 14,
          letterSpacing: "0.05em",
          boxShadow: loading ? "none" : `0 0 16px #F59E0B44`,
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        <TrendingUp size={16} />
        {loading ? "CALCULATING ECONOMIC SHOCKS..." : `RUN STRESS TEST — ${scenarios[selected].label.toUpperCase()}`}
      </button>

      <AnimatePresence>
        {hasRun && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-5"
          >
            {/* Metric cards */}
            <div className="grid grid-cols-3 gap-4">
              {[
                {
                  label: "Average PD",
                  baseline: `${avgPDBaseline.toFixed(1)}%`,
                  stressed: `${avgPDStressed.toFixed(1)}%`,
                  delta: `▲ ${(avgPDStressed - avgPDBaseline).toFixed(1)}%`,
                  bad: true,
                },
                {
                  label: "Total Expected Loss",
                  baseline: `₹${(totalELBaseline / 100000).toFixed(1)}L`,
                  stressed: `₹${(totalELStressed / 100000).toFixed(1)}L`,
                  delta: `▲ ${(((totalELStressed - totalELBaseline) / totalELBaseline) * 100).toFixed(1)}%`,
                  bad: true,
                },
                {
                  label: "Reject Rate",
                  baseline: `${rejectRateBaseline.toFixed(0)}%`,
                  stressed: `${rejectRateStressed.toFixed(0)}%`,
                  delta: rejectRateStressed > rejectRateBaseline ? `▲ ${(rejectRateStressed - rejectRateBaseline).toFixed(0)}%` : `— No change`,
                  bad: rejectRateStressed > rejectRateBaseline,
                },
              ].map((m) => (
                <div key={m.label} className="rounded-lg p-4" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
                  <div style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{m.label}</div>
                  <div className="flex items-end gap-3">
                    <div>
                      <div style={{ fontSize: 10, color: TEXT_MUTED, marginBottom: 2 }}>Baseline</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{m.baseline}</div>
                    </div>
                    <div style={{ color: TEXT_MUTED, marginBottom: 4 }}>→</div>
                    <div>
                      <div style={{ fontSize: 10, color: TEXT_MUTED, marginBottom: 2 }}>Stressed</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: m.bad ? RED : GREEN, fontFamily: "JetBrains Mono" }}>{m.stressed}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: m.bad ? RED : GREEN, fontFamily: "IBM Plex Mono", marginTop: 6 }}>{m.delta}</div>
                </div>
              ))}
            </div>

            {/* Bar Chart */}
            <div className="rounded-lg p-5" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 16, fontFamily: "IBM Plex Mono" }}>
                Scenario Impact on EL Distribution
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
                  <XAxis dataKey="name" stroke={TEXT_MUTED} tick={{ fontSize: 11, fill: TEXT_MUTED, fontFamily: "IBM Plex Mono" }} />
                  <YAxis stroke={TEXT_MUTED} tick={{ fontSize: 10, fill: TEXT_MUTED, fontFamily: "JetBrains Mono" }} tickFormatter={v => `₹${(v / 1000).toFixed(1)}K`} />
                  <Tooltip
                    formatter={(v: number) => [`₹${v.toLocaleString()}`, "Total EL"]}
                    contentStyle={{ backgroundColor: "#1E2A3A", border: `1px solid ${BORDER}`, fontSize: 11, fontFamily: "IBM Plex Mono" }}
                    labelStyle={{ color: TEXT_PRIMARY }}
                  />
                  <Bar dataKey="EL" radius={[4, 4, 0, 0]}>
                    {barData.map((d, i) => (
                      <Cell key={i} fill={d.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Applicant Table */}
            <div className="rounded-lg overflow-hidden" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
              <div className="px-5 py-3" style={{ borderBottom: `1px solid ${BORDER}` }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, fontFamily: "IBM Plex Mono" }}>
                  Applicant-Level Stress Impact
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full" style={{ borderCollapse: "collapse", fontSize: 11 }}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                      {["ID", "Baseline PD", "Stressed PD", "Baseline EL", "Stressed EL", "Δ EL", "Decision Change"].map(h => (
                        <th key={h} className="px-4 py-2.5 text-left" style={{ color: TEXT_MUTED, fontSize: 10, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 500 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stressedApps.map((a, i) => (
                      <tr key={a.id} style={{
                        backgroundColor: a.flipped ? "#F59E0B08" : i % 2 === 0 ? "transparent" : "#0D1321",
                        borderBottom: `1px solid ${BORDER}22`,
                        borderLeft: a.flipped ? `2px solid ${AMBER}` : "2px solid transparent",
                      }}>
                        <td className="px-4 py-2.5" style={{ color: CYAN, fontFamily: "IBM Plex Mono", fontSize: 10 }}>{a.id}</td>
                        <td className="px-4 py-2.5" style={{ color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{a.basePD.toFixed(1)}%</td>
                        <td className="px-4 py-2.5" style={{ color: RED, fontFamily: "JetBrains Mono" }}>{a.sPD.toFixed(1)}%</td>
                        <td className="px-4 py-2.5" style={{ color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>₹{a.baseEL.toLocaleString()}</td>
                        <td className="px-4 py-2.5" style={{ color: RED, fontFamily: "JetBrains Mono" }}>₹{Math.round(a.sEL).toLocaleString()}</td>
                        <td className="px-4 py-2.5" style={{ color: RED, fontFamily: "JetBrains Mono" }}>+₹{Math.round(a.sEL - a.baseEL).toLocaleString()}</td>
                        <td className="px-4 py-2.5">
                          {a.flipped ? (
                            <div className="flex items-center gap-1.5">
                              <DecisionPill d={a.baseDec} small />
                              <span style={{ color: AMBER, fontSize: 9 }}>→</span>
                              <DecisionPill d={a.sDec} small />
                            </div>
                          ) : (
                            <span style={{ color: TEXT_MUTED, fontSize: 10 }}>No change</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
