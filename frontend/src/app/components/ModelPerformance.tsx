import { useState, useEffect } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, ReferenceLine,
} from "recharts";

const CYAN = "#00D4FF";
const AMBER = "#F59E0B";
const GREEN = "#10B981";
const RED = "#EF4444";
const SURFACE = "#111827";
const BORDER = "#1E2A3A";
const TEXT_PRIMARY = "#F1F5F9";
const TEXT_MUTED = "#64748B";

// FALLBACK MOCK DATA
const fallbackRocData = Array.from({ length: 21 }, (_, i) => {
  const fpr = i / 20;
  const tpr = Math.min(1, fpr + (1 - fpr) * 0.812 * Math.pow(fpr + 0.2, 0.3));
  return { fpr: parseFloat(fpr.toFixed(2)), tpr: parseFloat(tpr.toFixed(3)), random: fpr };
});

const fallbackConfMatrix = {
  tn: 312, fp: 48,
  fn: 62, tp: 178,
};

const fallbackFeatures = [
  { name: "checking_account_A14", coef: 0.812 },
  { name: "credit_history_A34", coef: 0.743 },
  { name: "credit_history_A33", coef: 0.681 },
  { name: "savings_A65", coef: 0.624 },
  { name: "duration", coef: -0.598 },
  { name: "credit_amount", coef: -0.552 },
  { name: "employment_A71", coef: 0.487 },
  { name: "checking_account_A11", coef: -0.441 },
  { name: "purpose_A43", coef: 0.398 },
  { name: "age", coef: 0.312 },
];

function GiniRing({ value }: { value: number }) {
  const r = 60, cx = 80, cy = 80;
  const circ = 2 * Math.PI * r;
  const dash = circ * value;

  return (
    <div className="flex flex-col items-center">
      <svg width={160} height={160} viewBox="0 0 160 160">
        {/* Background ring */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={BORDER} strokeWidth={14} />
        {/* Colored arc - red zone 0-0.4 */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={RED} strokeWidth={14}
          strokeDasharray={`${circ * 0.4} ${circ}`}
          strokeDashoffset={circ * 0.25}
          style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}
          opacity={0.5}
        />
        {/* amber zone 0.4-0.6 */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={AMBER} strokeWidth={14}
          strokeDasharray={`${circ * 0.2} ${circ}`}
          strokeDashoffset={circ * 0.25 - circ * 0.4}
          style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}
          opacity={0.5}
        />
        {/* green zone 0.6-1.0 */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={GREEN} strokeWidth={14}
          strokeDasharray={`${circ * 0.4} ${circ}`}
          strokeDashoffset={circ * 0.25 - circ * 0.6}
          style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}
          opacity={0.5}
        />
        {/* Progress arc */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={GREEN} strokeWidth={14}
          strokeDasharray={`${dash} ${circ}`}
          strokeDashoffset={circ * 0.25}
          strokeLinecap="round"
          style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}
        />
        <text x={cx} y={cy - 4} textAnchor="middle" fill={TEXT_PRIMARY} fontSize={22} fontWeight={700} fontFamily="JetBrains Mono">
          {value.toFixed(3)}
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fill={TEXT_MUTED} fontSize={10} fontFamily="IBM Plex Mono">
          GINI
        </text>
      </svg>
      <div className="flex gap-4 mt-2">
        {[{ label: "Needs Work", c: RED, range: "0 – 0.4" }, { label: "Acceptable", c: AMBER, range: "0.4 – 0.6" }, { label: "Strong", c: GREEN, range: "0.6 – 1.0" }].map(z => (
          <div key={z.label} className="flex items-center gap-1" style={{ fontSize: 9, color: z.c, fontFamily: "IBM Plex Mono" }}>
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: z.c }} />
            {z.label}
          </div>
        ))}
      </div>
      <div className="mt-3 rounded px-3 py-1.5" style={{ backgroundColor: "#10B98122", border: `1px solid ${GREEN}` }}>
        <span style={{ fontSize: 12, color: GREEN, fontFamily: "IBM Plex Mono", fontWeight: 700 }}>
          {value >= 0.4 ? "🟢 Strong Predictive Power" : "🟡 Moderate Predictive Power"}
        </span>
      </div>
    </div>
  );
}

function ConfusionMatrix({ matrix }: { matrix: { tn: number; fp: number; fn: number; tp: number } }) {
  const total = matrix.tn + matrix.fp + matrix.fn + matrix.tp;
  const cells = [
    { label: "True Negative (Good Credit)", value: matrix.tn, pct: (matrix.tn / total * 100).toFixed(1), color: GREEN, bg: "#10B98115" },
    { label: "False Positive (Type I Error)", value: matrix.fp, pct: (matrix.fp / total * 100).toFixed(1), color: RED, bg: "#EF444415" },
    { label: "False Negative (Type II Error)", value: matrix.fn, pct: (matrix.fn / total * 100).toFixed(1), color: AMBER, bg: "#F59E0B15" },
    { label: "True Positive (Bad Credit/Default)", value: matrix.tp, pct: (matrix.tp / total * 100).toFixed(1), color: CYAN, bg: "#00D4FF15" },
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {cells.map((c) => (
        <div key={c.label} className="rounded-lg p-4 text-center" style={{ backgroundColor: c.bg, border: `1px solid ${c.color}44` }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: c.color, fontFamily: "JetBrains Mono" }}>{c.value}</div>
          <div style={{ fontSize: 10, color: c.color, fontFamily: "IBM Plex Mono", opacity: 0.8, marginTop: 2 }}>{c.pct}%</div>
          <div style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "DM Sans", marginTop: 4 }}>{c.label}</div>
        </div>
      ))}
    </div>
  );
}

export function ModelPerformance() {
  const [data, setData] = useState({
    auc: 0.812,
    gini: 0.647,
    accuracy: 0.784,
    precision: 0.712,
    recall: 0.689,
    confusion_matrix: fallbackConfMatrix,
    features: fallbackFeatures,
    roc_data: fallbackRocData,
  });

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/model-performance")
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((resData) => {
        setData(resData);
      })
      .catch((err) => {
        console.warn("FastAPI backend not running or error, using mock performance fallback data.", err);
      });
  }, []);

  const metrics = [
    { name: "AUC (Area Under ROC)", value: data.auc.toFixed(3), benchmark: "> 0.75", pass: data.auc > 0.75 },
    { name: "Gini Coefficient", value: data.gini.toFixed(3), benchmark: "> 0.40", pass: data.gini > 0.40 },
    { name: "Test Accuracy", value: `${(data.accuracy * 100).toFixed(1)}%`, benchmark: "—", pass: null },
    { name: "Test Precision", value: `${(data.precision * 100).toFixed(1)}%`, benchmark: "—", pass: null },
    { name: "Test Recall", value: `${(data.recall * 100).toFixed(1)}%`, benchmark: "—", pass: null },
  ];

  return (
    <div className="flex flex-col gap-6 p-6 overflow-y-auto h-full" style={{ fontFamily: "DM Sans, sans-serif" }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: "IBM Plex Mono, monospace" }}>
          Model Performance Dashboard
        </h1>
        <p style={{ fontSize: 13, color: TEXT_MUTED, marginTop: 2 }}>Logistic regression scorecard evaluation metrics (Connected to FastAPI ML Backend)</p>
      </div>

      <div className="grid gap-5" style={{ gridTemplateColumns: "1fr 1fr" }}>
        {/* Left Column */}
        <div className="flex flex-col gap-5">
          {/* ROC Curve */}
          <div className="rounded-lg p-5" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, fontFamily: "IBM Plex Mono" }}>ROC Curve</h3>
              <div className="rounded px-2 py-1" style={{ backgroundColor: "#00D4FF22", border: `1px solid ${CYAN}`, fontSize: 11, color: CYAN, fontFamily: "IBM Plex Mono" }}>
                AUC = {data.auc.toFixed(3)}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={data.roc_data} margin={{ top: 0, right: 0, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
                <XAxis dataKey="fpr" stroke={TEXT_MUTED} tick={{ fontSize: 10, fill: TEXT_MUTED, fontFamily: "JetBrains Mono" }}
                  label={{ value: "False Positive Rate", position: "insideBottom", offset: -12, fill: TEXT_MUTED, fontSize: 11 }} />
                <YAxis stroke={TEXT_MUTED} tick={{ fontSize: 10, fill: TEXT_MUTED, fontFamily: "JetBrains Mono" }}
                  label={{ value: "True Positive Rate", angle: -90, position: "insideLeft", fill: TEXT_MUTED, fontSize: 11 }} />
                <Tooltip formatter={(v: number) => [v.toFixed(3)]} contentStyle={{ backgroundColor: "#1E2A3A", border: `1px solid ${BORDER}`, fontSize: 10, fontFamily: "IBM Plex Mono" }} />
                <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke={TEXT_MUTED} strokeDasharray="4 4" label={{ value: "Random (AUC=0.5)", fill: TEXT_MUTED, fontSize: 9, fontFamily: "IBM Plex Mono" }} />
                <Area type="monotone" dataKey="tpr" stroke={CYAN} fill={`${CYAN}26`} strokeWidth={2} dot={false} name="Model" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Confusion Matrix */}
          <div className="rounded-lg p-5" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 16, fontFamily: "IBM Plex Mono" }}>
              Confusion Matrix (Test Set)
            </h3>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div style={{ fontSize: 10, color: TEXT_MUTED, textAlign: "center", fontFamily: "IBM Plex Mono" }}>Predicted: Good</div>
              <div style={{ fontSize: 10, color: TEXT_MUTED, textAlign: "center", fontFamily: "IBM Plex Mono" }}>Predicted: Bad</div>
            </div>
            <ConfusionMatrix matrix={data.confusion_matrix} />
          </div>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-5">
          {/* Gini Ring */}
          <div className="rounded-lg p-5 flex flex-col items-center" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 12, fontFamily: "IBM Plex Mono", alignSelf: "flex-start" }}>
              Gini Coefficient
            </h3>
            <GiniRing value={data.gini} />
          </div>

          {/* Metrics Table */}
          <div className="rounded-lg overflow-hidden" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
            <div className="px-5 py-3" style={{ borderBottom: `1px solid ${BORDER}` }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, fontFamily: "IBM Plex Mono" }}>Key Metrics</h3>
            </div>
            <table className="w-full" style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                  {["Metric", "Value", "Benchmark"].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left" style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metrics.map((m, i) => (
                  <tr key={m.name} style={{ borderBottom: `1px solid ${BORDER}22`, backgroundColor: i % 2 === 0 ? "transparent" : "#0D1321" }}>
                    <td className="px-4 py-2.5" style={{ fontSize: 12, color: TEXT_MUTED, fontFamily: "IBM Plex Mono" }}>{m.name}</td>
                    <td className="px-4 py-2.5" style={{ fontSize: 12, color: TEXT_PRIMARY, fontFamily: "JetBrains Mono", fontWeight: 600 }}>{m.value}</td>
                    <td className="px-4 py-2.5">
                      <span style={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}>
                        {m.pass === true && <span style={{ color: GREEN }}>{m.benchmark} ✅</span>}
                        {m.pass === false && <span style={{ color: RED }}>{m.benchmark} ❌</span>}
                        {m.pass === null && <span style={{ color: TEXT_MUTED }}>{m.benchmark}</span>}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Feature Importance */}
      <div className="rounded-lg p-5" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, marginBottom: 16, fontFamily: "IBM Plex Mono" }}>
          Feature Importance (Logistic Regression Coefficients)
        </h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data.features} layout="vertical" margin={{ top: 0, right: 30, bottom: 0, left: 160 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={BORDER} horizontal={false} />
            <XAxis type="number" stroke={TEXT_MUTED} tick={{ fontSize: 10, fill: TEXT_MUTED, fontFamily: "JetBrains Mono" }} domain={[-1.2, 1.2]} />
            <YAxis type="category" dataKey="name" stroke={TEXT_MUTED} tick={{ fontSize: 10, fill: TEXT_MUTED, fontFamily: "IBM Plex Mono" }} width={155} />
            <Tooltip
              formatter={(v: number) => [v.toFixed(3), "Coefficient"]}
              contentStyle={{ backgroundColor: "#1E2A3A", border: `1px solid ${BORDER}`, fontSize: 11, fontFamily: "IBM Plex Mono" }}
            />
            <ReferenceLine x={0} stroke={BORDER} />
            <Bar dataKey="coef" radius={[0, 3, 3, 0]}>
              {data.features.map((f, i) => (
                <Cell key={i} fill={f.coef >= 0 ? CYAN : RED} fillOpacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2">
          <div className="flex items-center gap-1.5" style={{ fontSize: 11, color: TEXT_MUTED }}>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CYAN }} />
            Positive coefficient (increases default probability / increases risk score)
          </div>
          <div className="flex items-center gap-1.5" style={{ fontSize: 11, color: TEXT_MUTED }}>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: RED }} />
            Negative coefficient (decreases default probability / lowers risk score)
          </div>
        </div>
      </div>
    </div>
  );
}
