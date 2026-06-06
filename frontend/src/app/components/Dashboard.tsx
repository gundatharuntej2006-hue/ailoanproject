import { useState, useEffect } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { TrendingUp, TrendingDown } from "lucide-react";

const CYAN = "#00D4FF";
const AMBER = "#F59E0B";
const GREEN = "#10B981";
const RED = "#EF4444";
const SURFACE = "#111827";
const BORDER = "#1E2A3A";
const TEXT_PRIMARY = "#F1F5F9";
const TEXT_MUTED = "#64748B";

function useCountUp(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setVal(target); clearInterval(timer); }
      else setVal(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return val;
}

function MetricCard({
  title, value, subtitle, trend, trendVal, accent, children,
}: {
  title: string; value: string; subtitle: string; trend?: "up" | "down"; trendVal?: string; accent?: string; children?: React.ReactNode;
}) {
  const ac = accent || CYAN;
  return (
    <div
      className="rounded-lg p-5 flex flex-col gap-2 relative overflow-hidden"
      style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}`, boxShadow: `0 0 0 1px ${ac}22, inset 0 1px 0 ${ac}` }}
    >
      <div style={{ fontSize: 11, color: TEXT_MUTED, fontFamily: "DM Sans", textTransform: "uppercase", letterSpacing: "0.08em" }}>
        {title}
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: "JetBrains Mono, monospace" }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: TEXT_MUTED, fontFamily: "DM Sans" }}>{subtitle}</div>
      {trendVal && (
        <div className="flex items-center gap-1 mt-1" style={{ fontSize: 12, color: trend === "up" ? RED : GREEN, fontFamily: "IBM Plex Mono" }}>
          {trend === "up" ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {trendVal}
        </div>
      )}
      {children}
    </div>
  );
}

const sparkData = [
  { v: 14 }, { v: 16 }, { v: 15 }, { v: 18 }, { v: 17 }, { v: 19 }, { v: 18.4 },
];

function Sparkline() {
  return (
    <div style={{ height: 32 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={sparkData}>
          <Line type="monotone" dataKey="v" stroke={CYAN} strokeWidth={1.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// FALLBACK DATA (used on connection failure)
const fallbackScatterData = [
  ...Array.from({ length: 25 }, (_, i) => ({
    score: 300 + Math.random() * 175, pd: 25 + Math.random() * 30, bucket: "reject",
  })),
  ...Array.from({ length: 30 }, (_, i) => ({
    score: 475 + Math.random() * 37, pd: 15 + Math.random() * 15, bucket: "review",
  })),
  ...Array.from({ length: 65 }, (_, i) => ({
    score: 512 + Math.random() * 338, pd: Math.random() * 18, bucket: "approve",
  })),
];

const fallbackDonutData = [
  { name: "Approve", value: 61, color: GREEN },
  { name: "Review", value: 22, color: AMBER },
  { name: "Reject", value: 17, color: RED },
];

const fallbackRecentApps = [
  { id: "APP-2841", amount: "₹12,500", dur: "36 mo", pd: "8.2%", lgd: "45%", ead: "₹12,500", el: "₹462", score: 621, decision: "APPROVED" },
  { id: "APP-2840", amount: "₹8,000", dur: "24 mo", pd: "23.4%", lgd: "60%", ead: "₹8,000", el: "₹1,123", score: 541, decision: "APPROVED" },
  { id: "APP-2839", amount: "₹5,000", dur: "12 mo", pd: "31.1%", lgd: "70%", ead: "₹5,000", el: "₹1,089", score: 492, decision: "REVIEW" },
  { id: "APP-2838", amount: "₹18,000", dur: "60 mo", pd: "45.2%", lgd: "80%", ead: "₹18,000", el: "₹6,509", score: 378, decision: "REJECTED" },
  { id: "APP-2837", amount: "₹9,500", dur: "48 mo", pd: "12.1%", lgd: "35%", ead: "₹9,500", el: "₹403", score: 688, decision: "APPROVED" },
  { id: "APP-2836", amount: "₹14,000", dur: "36 mo", pd: "28.7%", lgd: "65%", ead: "₹14,000", el: "₹2,610", score: 503, decision: "REVIEW" },
];

function DecisionPill({ d }: { d: string }) {
  const map: Record<string, { bg: string; color: string; glow: string }> = {
    APPROVED: { bg: "#10B98122", color: GREEN, glow: "#10B98133" },
    REVIEW: { bg: "#F59E0B22", color: AMBER, glow: "#F59E0B33" },
    REJECTED: { bg: "#EF444422", color: RED, glow: "#EF444433" },
  };
  const s = map[d] || map.APPROVED;
  return (
    <span
      className="px-2 py-0.5 rounded text-xs font-mono"
      style={{
        backgroundColor: s.bg,
        color: s.color,
        boxShadow: `0 0 6px ${s.glow}`,
        fontFamily: "IBM Plex Mono, monospace",
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: "0.05em",
      }}
    >
      {d}
    </span>
  );
}

function GiniBar({ value }: { value: number }) {
  return (
    <div className="w-full mt-2">
      <div className="rounded-full overflow-hidden" style={{ height: 6, backgroundColor: "#1E2A3A" }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${value * 100}%`, background: `linear-gradient(90deg, ${GREEN}, ${CYAN})` }}
        />
      </div>
      <div className="flex justify-between mt-1" style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "IBM Plex Mono" }}>
        <span>0</span><span>0.5</span><span>1.0</span>
      </div>
    </div>
  );
}

function ApprovalDonut({ data }: { data: any[] }) {
  return (
    <div className="mt-1" style={{ height: 60 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={20} outerRadius={28} dataKey="value" startAngle={90} endAngle={-270}>
            {data.map((d, i) => <Cell key={i} fill={d.color} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

function CustomScatterTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="rounded p-2" style={{ backgroundColor: "#1E2A3A", border: `1px solid ${BORDER}`, fontSize: 11, fontFamily: "IBM Plex Mono", color: TEXT_PRIMARY }}>
      <div>Score: {Math.round(d.score)}</div>
      <div>PD: {d.pd.toFixed(1)}%</div>
    </div>
  );
}

const fallbackElBucket = [
  { name: "Approve", el: "₹403 avg", color: GREEN },
  { name: "Review", el: "₹1,865 avg", color: AMBER },
  { name: "Reject", el: "₹6,509 avg", color: RED },
];

export function Dashboard() {
  const [data, setData] = useState({
    total_portfolio_el: 24815,
    avg_pd: 18.4,
    gini_coefficient: 0.647,
    approve_rate: 61.2,
    review_rate: 22.0,
    reject_rate: 16.8,
    scatter_data: fallbackScatterData,
    recent_applications: fallbackRecentApps,
    el_bucket: fallbackElBucket,
  });

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/portfolio-stats")
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((resData) => {
        setData(resData);
      })
      .catch((err) => {
        console.warn("FastAPI backend not running or error, using mock fallback data.", err);
      });
  }, []);

  const donutData = [
    { name: "Approve", value: parseFloat(data.approve_rate.toFixed(1)), color: GREEN },
    { name: "Review", value: parseFloat(data.review_rate.toFixed(1)), color: AMBER },
    { name: "Reject", value: parseFloat(data.reject_rate.toFixed(1)), color: RED },
  ];

  const el = useCountUp(data.total_portfolio_el * 100);
  const pd = useCountUp(data.avg_pd * 10, 1000);

  return (
    <div className="flex flex-col gap-6 p-6 overflow-y-auto h-full" style={{ fontFamily: "DM Sans, sans-serif" }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: "IBM Plex Mono, monospace" }}>
          Portfolio Overview
        </h1>
        <p style={{ fontSize: 13, color: TEXT_MUTED, marginTop: 2 }}>Real-time risk analytics dashboard (Connected to FastAPI ML Backend)</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        <MetricCard
          title="Total Portfolio EL"
          value={`₹${(el / 100).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`}
          subtitle="Expected Loss (PD × LGD × EAD)"
          trend="up"
          trendVal="▲ 3.2% vs last month"
        />
        <MetricCard
          title="Average PD"
          value={`${(pd / 10).toFixed(1)}%`}
          subtitle="Portfolio Probability of Default"
          accent={AMBER}
        >
          <Sparkline />
        </MetricCard>
        <MetricCard
          title="Gini Coefficient"
          value={data.gini_coefficient.toFixed(3)}
          subtitle="Model Discrimination Power 🟢 Strong"
          accent={GREEN}
        >
          <GiniBar value={data.gini_coefficient} />
        </MetricCard>
        <MetricCard
          title="Approval Rate"
          value={`${data.approve_rate.toFixed(1)}%`}
          subtitle="Approve / Review / Reject"
          accent={CYAN}
        >
          <ApprovalDonut data={donutData} />
        </MetricCard>
      </div>

      {/* Middle Section */}
      <div className="grid gap-4" style={{ gridTemplateColumns: "60fr 40fr" }}>
        {/* Scatter Plot */}
        <div className="rounded-lg p-5" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 16, fontFamily: "IBM Plex Mono" }}>
            Portfolio Risk Distribution
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <ScatterChart margin={{ top: 0, right: 20, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2A3A" />
              <XAxis dataKey="score" name="Credit Score" domain={[300, 850]} type="number" stroke={TEXT_MUTED} tick={{ fontSize: 10, fill: TEXT_MUTED, fontFamily: "JetBrains Mono" }} label={{ value: "Credit Score", position: "insideBottom", offset: -12, fill: TEXT_MUTED, fontSize: 11 }} />
              <YAxis dataKey="pd" name="PD%" stroke={TEXT_MUTED} tick={{ fontSize: 10, fill: TEXT_MUTED, fontFamily: "JetBrains Mono" }} label={{ value: "PD %", angle: -90, position: "insideLeft", fill: TEXT_MUTED, fontSize: 11 }} />
              <Tooltip content={<CustomScatterTooltip />} />
              {["reject", "review", "approve"].map((bucket) => (
                <Scatter
                  key={bucket}
                  name={bucket}
                  data={data.scatter_data.filter((d) => d.bucket === bucket)}
                  fill={bucket === "approve" ? GREEN : bucket === "review" ? AMBER : RED}
                  opacity={0.7}
                  r={4}
                />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2">
            {[{ label: "Approve", c: GREEN }, { label: "Review", c: AMBER }, { label: "Reject", c: RED }].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5" style={{ fontSize: 11, color: TEXT_MUTED }}>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: l.c }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* Decision Breakdown */}
        <div className="rounded-lg p-5" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 8, fontFamily: "IBM Plex Mono" }}>
            Decision Breakdown
          </h3>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donutData} cx="50%" cy="50%" innerRadius={50} outerRadius={72} dataKey="value" startAngle={90} endAngle={-270} paddingAngle={3}>
                  {donutData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={(v) => [`${v}%`]} contentStyle={{ backgroundColor: "#1E2A3A", border: `1px solid ${BORDER}`, fontSize: 11, fontFamily: "IBM Plex Mono" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-1 mt-2">
            {donutData.map((d) => (
              <div key={d.name} className="flex items-center justify-between" style={{ fontSize: 12 }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                  <span style={{ color: TEXT_MUTED }}>{d.name}</span>
                </div>
                <span style={{ color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{d.value}%</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${BORDER}` }}>
            <div style={{ fontSize: 11, color: TEXT_MUTED, marginBottom: 6, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Avg EL per Bucket
            </div>
            {data.el_bucket.map((b) => (
              <div key={b.name} className="flex justify-between" style={{ fontSize: 11, color: TEXT_MUTED, marginBottom: 3 }}>
                <span style={{ color: b.color }}>{b.name}</span>
                <span style={{ fontFamily: "JetBrains Mono", color: TEXT_PRIMARY }}>{b.el}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="rounded-lg overflow-hidden" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
        <div className="px-5 py-3" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, fontFamily: "IBM Plex Mono" }}>
            Recent Applications
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: "collapse", fontSize: 12, fontFamily: "DM Sans" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                {["Applicant ID", "Credit Amount", "Duration", "PD", "LGD", "EAD", "EL", "Score", "Decision"].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left" style={{ color: TEXT_MUTED, fontSize: 11, fontFamily: "IBM Plex Mono", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.recent_applications.map((r, i) => (
                <tr key={r.id} style={{ backgroundColor: i % 2 === 0 ? "transparent" : "#0D1321", borderBottom: `1px solid ${BORDER}22` }}>
                  <td className="px-4 py-2.5" style={{ color: CYAN, fontFamily: "IBM Plex Mono", fontSize: 11 }}>{r.id}</td>
                  <td className="px-4 py-2.5" style={{ color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{r.amount}</td>
                  <td className="px-4 py-2.5" style={{ color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{r.dur}</td>
                  <td className="px-4 py-2.5" style={{ color: parseFloat(r.pd) > 30 ? RED : parseFloat(r.pd) > 20 ? AMBER : GREEN, fontFamily: "JetBrains Mono" }}>{r.pd}</td>
                  <td className="px-4 py-2.5" style={{ color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{r.lgd}</td>
                  <td className="px-4 py-2.5" style={{ color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{r.ead}</td>
                  <td className="px-4 py-2.5" style={{ color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{r.el}</td>
                  <td className="px-4 py-2.5" style={{ color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{r.score}</td>
                  <td className="px-4 py-2.5"><DecisionPill d={r.decision} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
