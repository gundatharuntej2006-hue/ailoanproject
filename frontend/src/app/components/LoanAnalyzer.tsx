import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Info, Zap } from "lucide-react";

const CYAN = "#00D4FF";
const AMBER = "#F59E0B";
const GREEN = "#10B981";
const RED = "#EF4444";
const SURFACE = "#111827";
const BORDER = "#1E2A3A";
const TEXT_PRIMARY = "#F1F5F9";
const TEXT_MUTED = "#64748B";

function useCountUp(target: number, run: boolean, duration = 1000) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!run) { setVal(0); return; }
    let current = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { setVal(target); clearInterval(timer); }
      else setVal(current);
    }, 16);
    return () => clearInterval(timer);
  }, [target, run, duration]);
  return val;
}

const purposeOptions = ["Car", "Furniture", "Education", "Business", "Domestic Appliances", "Repairs", "Vacation", "Retraining", "Other"];
const checkingMap: Record<string, string> = {
  A11: "< 0 DM (Negative)", A12: "0–200 DM", A13: "> 200 DM", A14: "No Account",
};
const savingsMap: Record<string, string> = {
  A61: "< 100 DM", A62: "100–500 DM", A63: "500–1000 DM", A64: "> 1000 DM", A65: "Unknown",
};
const employmentMap: Record<string, string> = {
  A71: "Unemployed", A72: "< 1 Year", A73: "1–4 Years", A74: "4–7 Years", A75: "> 7 Years",
};
const creditHistoryMap: Record<string, { label: string; lgd: number }> = {
  A30: { label: "No credits taken", lgd: 0.35 },
  A31: { label: "All credits paid duly", lgd: 0.45 },
  A32: { label: "Existing credits paid duly", lgd: 0.50 },
  A33: { label: "Delay in paying off in the past", lgd: 0.60 },
  A34: { label: "Critical account / other credits", lgd: 0.80 },
};

function computePD(form: any): number {
  let score = 0;
  const amount = form.creditAmount;
  const duration = form.duration;
  if (amount > 15000) score += 2;
  else if (amount > 8000) score += 1;
  if (duration > 48) score += 2;
  else if (duration > 24) score += 1;
  if (form.checking === "A14") score -= 2;
  else if (form.checking === "A11") score += 2;
  if (form.savings === "A65") score += 1;
  else if (form.savings === "A61") score += 1;
  if (form.employment === "A71") score += 3;
  else if (form.employment === "A72") score += 2;
  else if (form.employment === "A75") score -= 1;
  if (form.age < 25) score += 1;
  else if (form.age > 50) score -= 1;
  if (form.housing === "Rent") score += 1;
  const base = 18;
  return Math.min(Math.max(base + score * 3, 5), 75);
}

function computeScore(pd: number): number {
  const odds = (100 - pd) / pd;
  return Math.round(487.12 + 28.85 * Math.log(odds));
}

function getDecision(score: number): { label: string; color: string; bg: string } {
  if (score >= 512) return { label: "APPROVED", color: GREEN, bg: "#10B98122" };
  if (score >= 475) return { label: "REVIEW", color: AMBER, bg: "#F59E0B22" };
  return { label: "REJECTED", color: RED, bg: "#EF444422" };
}

function getRiskTier(pd: number): { label: string; color: string } {
  if (pd < 15) return { label: "LOW", color: GREEN };
  if (pd < 30) return { label: "MEDIUM", color: AMBER };
  return { label: "HIGH", color: RED };
}

function ScoreGauge({ score, animate }: { score: number; animate: boolean }) {
  const [displayScore, setDisplayScore] = useState(300);
  const min = 300, max = 850;

  useEffect(() => {
    if (!animate) { setDisplayScore(300); return; }
    let cur = 300;
    const step = (score - 300) / (1200 / 16);
    const timer = setInterval(() => {
      cur += step;
      if (cur >= score) { setDisplayScore(score); clearInterval(timer); }
      else setDisplayScore(Math.round(cur));
    }, 16);
    return () => clearInterval(timer);
  }, [score, animate]);

  const pct = (displayScore - min) / (max - min);
  const angle = -180 + pct * 180;
  const r = 80;
  const cx = 110, cy = 100;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const nx = cx + r * Math.cos(toRad(angle));
  const ny = cy + r * Math.sin(toRad(angle));

  const decision = getDecision(displayScore);

  return (
    <div className="flex flex-col items-center">
      <svg width={220} height={120} viewBox="0 0 220 120">
        {/* Red zone */}
        <path d={`M ${cx + r * Math.cos(toRad(-180))} ${cy + r * Math.sin(toRad(-180))} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(toRad(-122))} ${cy + r * Math.sin(toRad(-122))}`}
          fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={0.8} />
        {/* Amber zone */}
        <path d={`M ${cx + r * Math.cos(toRad(-122))} ${cy + r * Math.sin(toRad(-122))} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(toRad(-107))} ${cy + r * Math.sin(toRad(-107))}`}
          fill="none" stroke={AMBER} strokeWidth={14} strokeLinecap="round" opacity={0.8} />
        {/* Green zone */}
        <path d={`M ${cx + r * Math.cos(toRad(-107))} ${cy + r * Math.sin(toRad(-107))} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(toRad(0))} ${cy + r * Math.sin(toRad(0))}`}
          fill="none" stroke={GREEN} strokeWidth={14} strokeLinecap="round" opacity={0.8} />
        {/* Track */}
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#1E2A3A" strokeWidth={14} />
        {/* Arc zones again (on top of track) */}
        <path d={`M ${cx + r * Math.cos(toRad(-180))} ${cy + r * Math.sin(toRad(-180))} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(toRad(-122))} ${cy + r * Math.sin(toRad(-122))}`}
          fill="none" stroke={RED} strokeWidth={12} strokeLinecap="butt" opacity={0.6} />
        <path d={`M ${cx + r * Math.cos(toRad(-122))} ${cy + r * Math.sin(toRad(-122))} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(toRad(-107))} ${cy + r * Math.sin(toRad(-107))}`}
          fill="none" stroke={AMBER} strokeWidth={12} strokeLinecap="butt" opacity={0.6} />
        <path d={`M ${cx + r * Math.cos(toRad(-107))} ${cy + r * Math.sin(toRad(-107))} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(toRad(0))} ${cy + r * Math.sin(toRad(0))}`}
          fill="none" stroke={GREEN} strokeWidth={12} strokeLinecap="butt" opacity={0.6} />
        {/* Needle */}
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={TEXT_PRIMARY} strokeWidth={2} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={5} fill={TEXT_PRIMARY} />
        {/* Zone labels */}
        <text x={cx - r + 5} y={cy + 20} fill={RED} fontSize={8} fontFamily="IBM Plex Mono">300</text>
        <text x={cx + r - 18} y={cy + 20} fill={GREEN} fontSize={8} fontFamily="IBM Plex Mono">850</text>
      </svg>
      <div style={{ textAlign: "center", marginTop: -8 }}>
        <div style={{ fontSize: 32, fontWeight: 700, color: decision.color, fontFamily: "JetBrains Mono, monospace" }}>
          {displayScore}
        </div>
        <div style={{ fontSize: 11, color: TEXT_MUTED, fontFamily: "IBM Plex Mono" }}>
          Score = 487.12 + 28.85 × ln(odds)
        </div>
      </div>
    </div>
  );
}

function InputGroup({ label, children, tooltip }: { label: string; children: React.ReactNode; tooltip?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <span style={{ fontSize: 11, color: TEXT_MUTED, fontFamily: "DM Sans", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
          {label}
        </span>
        {tooltip && (
          <div className="relative">
            <Info size={11} style={{ color: TEXT_MUTED, cursor: "pointer" }} onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} />
            {show && (
              <div className="absolute left-4 top-0 z-10 rounded px-2 py-1 w-48" style={{ backgroundColor: "#1E2A3A", border: `1px solid ${BORDER}`, fontSize: 10, color: TEXT_PRIMARY, fontFamily: "DM Sans", lineHeight: 1.5 }}>
                {tooltip}
              </div>
            )}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

const inputStyle = {
  backgroundColor: "#0D1321",
  border: `1px solid ${BORDER}`,
  borderRadius: 6,
  color: TEXT_PRIMARY,
  fontSize: 13,
  padding: "8px 10px",
  fontFamily: "DM Sans, sans-serif",
  outline: "none",
  width: "100%",
};

export function LoanAnalyzer() {
  const [form, setForm] = useState({
    creditAmount: 8500,
    duration: 24,
    purpose: "Car",
    checking: "A12",
    savings: "A61",
    employment: "A73",
    age: 32,
    housing: "Own",
    creditHistory: "A33",
  });
  const [result, setResult] = useState<null | { pd: number; lgd: number; ead: number; el: number; score: number }>(null);
  const [animating, setAnimating] = useState(false);

  const pd = result?.pd ?? 0;
  const lgd = result?.lgd ?? 0;
  const ead = result?.ead ?? 0;
  const el = result?.el ?? 0;
  const score = result?.score ?? 300;

  const pdAnim = useCountUp(pd, animating);
  const elAnim = useCountUp(el, animating);
  const scoreAnim = score;

  function analyze() {
    const payload = {
      status: form.checking,
      duration: form.duration,
      credit_history: form.creditHistory,
      purpose: form.purpose,
      credit_amount: form.creditAmount,
      savings: form.savings,
      employment: form.employment,
      age: form.age,
      housing: form.housing
    };
    
    fetch("http://127.0.0.1:8000/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(res => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then(resData => {
        setResult({
          pd: resData.pd,
          lgd: resData.lgd,
          ead: resData.ead,
          el: resData.el,
          score: resData.score
        });
        setAnimating(false);
        setTimeout(() => setAnimating(true), 50);
      })
      .catch(err => {
        console.warn("FastAPI backend not running or error, using local fallback calculations.", err);
        const computedPD = computePD(form);
        const computedLGD = creditHistoryMap[form.creditHistory]?.lgd ?? 0.5;
        const computedEAD = form.creditAmount;
        const computedEL = computedPD / 100 * computedLGD * computedEAD;
        const computedScore = computeScore(computedPD);
        setResult({ pd: computedPD, lgd: computedLGD, ead: computedEAD, el: computedEL, score: computedScore });
        setAnimating(false);
        setTimeout(() => setAnimating(true), 50);
      });
  }

  const decision = result ? getDecision(score) : null;
  const riskTier = result ? getRiskTier(pd) : null;
  const odds = result ? ((100 - pd) / pd).toFixed(0) : "–";

  return (
    <div className="flex h-full overflow-hidden" style={{ fontFamily: "DM Sans, sans-serif" }}>
      {/* Left Panel */}
      <div className="flex flex-col overflow-y-auto" style={{ width: "40%", borderRight: `1px solid ${BORDER}`, padding: "24px 20px" }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: "IBM Plex Mono, monospace", marginBottom: 20 }}>
          Applicant Input
        </h2>

        {/* Section A */}
        <div className="mb-5">
          <div style={{ fontSize: 11, color: CYAN, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12, borderBottom: `1px solid ${BORDER}`, paddingBottom: 6 }}>
            Section A — Loan Details
          </div>
          <div className="flex flex-col gap-4">
            <InputGroup label="Credit Amount (₹)">
              <div className="flex items-center gap-2 rounded px-3 py-2" style={{ backgroundColor: "#0D1321", border: `1px solid ${BORDER}` }}>
                <span style={{ color: TEXT_MUTED, fontSize: 13 }}>₹</span>
                <input type="number" value={form.creditAmount} onChange={e => setForm(f => ({ ...f, creditAmount: +e.target.value }))}
                  style={{ background: "transparent", border: "none", color: TEXT_PRIMARY, fontSize: 13, outline: "none", width: "100%", fontFamily: "JetBrains Mono" }} />
              </div>
              <input type="range" min={1000} max={20000} step={500} value={form.creditAmount}
                onChange={e => setForm(f => ({ ...f, creditAmount: +e.target.value }))}
                style={{ width: "100%", accentColor: CYAN }} />
              <div className="flex justify-between" style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "IBM Plex Mono" }}>
                <span>₹1,000</span><span>₹20,000</span>
              </div>
            </InputGroup>
            <InputGroup label="Duration (months)">
              <input type="range" min={6} max={72} step={6} value={form.duration}
                onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))}
                style={{ width: "100%", accentColor: CYAN }} />
              <div className="flex justify-between" style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "IBM Plex Mono" }}>
                <span>6 mo</span><span style={{ color: CYAN, fontWeight: 600 }}>{form.duration} mo</span><span>72 mo</span>
              </div>
            </InputGroup>
            <InputGroup label="Purpose">
              <select value={form.purpose} onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))} style={inputStyle as any}>
                {purposeOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </InputGroup>
          </div>
        </div>

        {/* Section B */}
        <div className="mb-5">
          <div style={{ fontSize: 11, color: CYAN, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12, borderBottom: `1px solid ${BORDER}`, paddingBottom: 6 }}>
            Section B — Financial Profile
          </div>
          <div className="flex flex-col gap-4">
            <InputGroup label="Checking Account Status">
              <div className="grid grid-cols-2 gap-1.5">
                {Object.entries(checkingMap).map(([k, v]) => (
                  <button key={k} onClick={() => setForm(f => ({ ...f, checking: k }))}
                    className="rounded py-2 px-2 text-left transition-all"
                    style={{ fontSize: 11, backgroundColor: form.checking === k ? "#00D4FF22" : "#0D1321", border: `1px solid ${form.checking === k ? CYAN : BORDER}`, color: form.checking === k ? CYAN : TEXT_MUTED, fontFamily: "DM Sans" }}>
                    <div style={{ fontWeight: 600, fontFamily: "IBM Plex Mono" }}>{k}</div>
                    <div style={{ fontSize: 10, marginTop: 1 }}>{v}</div>
                  </button>
                ))}
              </div>
            </InputGroup>
            <InputGroup label="Savings Account">
              <select value={form.savings} onChange={e => setForm(f => ({ ...f, savings: e.target.value }))} style={inputStyle as any}>
                {Object.entries(savingsMap).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </InputGroup>
            <InputGroup label="Employment Duration">
              <select value={form.employment} onChange={e => setForm(f => ({ ...f, employment: e.target.value }))} style={inputStyle as any}>
                {Object.entries(employmentMap).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </InputGroup>
          </div>
        </div>

        {/* Section C */}
        <div className="mb-6">
          <div style={{ fontSize: 11, color: CYAN, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12, borderBottom: `1px solid ${BORDER}`, paddingBottom: 6 }}>
            Section C — Personal Details
          </div>
          <div className="flex flex-col gap-4">
            <InputGroup label="Age">
              <input type="number" min={18} max={80} value={form.age} onChange={e => setForm(f => ({ ...f, age: +e.target.value }))} style={inputStyle as any} />
            </InputGroup>
            <InputGroup label="Housing">
              <div className="flex gap-2">
                {["Own", "Free", "Rent"].map(h => (
                  <button key={h} onClick={() => setForm(f => ({ ...f, housing: h }))}
                    className="flex-1 py-2 rounded transition-all"
                    style={{ fontSize: 12, backgroundColor: form.housing === h ? "#00D4FF22" : "#0D1321", border: `1px solid ${form.housing === h ? CYAN : BORDER}`, color: form.housing === h ? CYAN : TEXT_MUTED }}>
                    {h}
                  </button>
                ))}
              </div>
            </InputGroup>
            <InputGroup label="Credit History" tooltip="Affects Loss Given Default (LGD) — determines recovery rate in default scenarios.">
              <select value={form.creditHistory} onChange={e => setForm(f => ({ ...f, creditHistory: e.target.value }))} style={inputStyle as any}>
                {Object.entries(creditHistoryMap).map(([k, v]) => <option key={k} value={k}>{k}: {v.label}</option>)}
              </select>
            </InputGroup>
          </div>
        </div>

        <button
          onClick={analyze}
          className="w-full py-3.5 rounded-lg flex items-center justify-center gap-2 transition-all"
          style={{
            background: `linear-gradient(135deg, #00D4FF, #0099BB)`,
            color: "#0A0E1A",
            fontFamily: "IBM Plex Mono, monospace",
            fontWeight: 700,
            fontSize: 14,
            letterSpacing: "0.05em",
            boxShadow: `0 0 20px #00D4FF44`,
          }}
        >
          <Zap size={16} />
          ANALYZE CREDIT RISK
        </button>
      </div>

      {/* Right Panel */}
      <div className="flex flex-col overflow-y-auto flex-1 p-6 gap-5">
        <h2 style={{ fontSize: 16, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: "IBM Plex Mono, monospace" }}>
          Analysis Results
        </h2>

        <AnimatePresence>
          {!result && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex-1 flex items-center justify-center flex-col gap-3"
              style={{ color: TEXT_MUTED, fontFamily: "IBM Plex Mono", fontSize: 13, textAlign: "center" }}
            >
              <div style={{ fontSize: 40, opacity: 0.3 }}>⚡</div>
              <div>Run analysis to see results</div>
              <div style={{ fontSize: 11 }}>Fill in applicant details and click ANALYZE CREDIT RISK</div>
            </motion.div>
          )}

          {result && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
              className="flex flex-col gap-5"
            >
              {/* EL Decomposition */}
              <div className="rounded-lg p-5" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
                <div style={{ fontSize: 11, color: TEXT_MUTED, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
                  Expected Loss Decomposition
                </div>
                <div className="flex items-center gap-2">
                  {[
                    { label: "PD", value: `${pdAnim.toFixed(1)}%`, desc: "Probability of Default", accent: false },
                    { label: "×", value: "", desc: "", accent: false, op: true },
                    { label: "LGD", value: `${(lgd * 100).toFixed(0)}%`, desc: "Loss Given Default", accent: false },
                    { label: "×", value: "", desc: "", accent: false, op: true },
                    { label: "EAD", value: `₹${ead.toLocaleString()}`, desc: "Exposure at Default", accent: false },
                    { label: "=", value: "", desc: "", accent: false, op: true },
                    { label: "EL", value: `₹${elAnim.toFixed(0)}`, desc: "Expected Loss", accent: true },
                  ].map((item, i) =>
                    item.op ? (
                      <span key={i} style={{ color: TEXT_MUTED, fontSize: 20, fontFamily: "IBM Plex Mono", flexShrink: 0 }}>{item.label}</span>
                    ) : (
                      <div key={i} className="flex-1 rounded-lg p-3 text-center" style={{
                        backgroundColor: item.accent ? "#00D4FF11" : "#0D1321",
                        border: `1px solid ${item.accent ? CYAN : BORDER}`,
                        boxShadow: item.accent ? `0 0 12px #00D4FF33` : "none",
                        minWidth: 0,
                      }}>
                        <div style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>{item.label}</div>
                        <div style={{ fontSize: item.accent ? 22 : 18, fontWeight: 700, color: item.accent ? CYAN : TEXT_PRIMARY, fontFamily: "JetBrains Mono, monospace" }}>{item.value}</div>
                        <div style={{ fontSize: 9, color: TEXT_MUTED, fontFamily: "DM Sans", marginTop: 3 }}>{item.desc}</div>
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Score Gauge */}
              <div className="rounded-lg p-5" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
                <div style={{ fontSize: 11, color: TEXT_MUTED, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                  Credit Score Gauge
                </div>
                <ScoreGauge score={score} animate={animating} />
                <div className="flex justify-center gap-6 mt-3">
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "IBM Plex Mono" }}>SCORE</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{score}</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "IBM Plex Mono" }}>ODDS</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>{odds}:1</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 10, color: TEXT_MUTED, fontFamily: "IBM Plex Mono" }}>DECISION</div>
                    <div className="rounded px-3 py-1 mt-1" style={{ backgroundColor: decision?.bg, color: decision?.color, fontSize: 11, fontFamily: "IBM Plex Mono", fontWeight: 700 }}>
                      {decision?.label}
                    </div>
                  </div>
                </div>
                <div className="flex justify-center gap-4 mt-3">
                  {[{ label: "Reject", range: "300–475", c: RED }, { label: "Review", range: "475–512", c: AMBER }, { label: "Approve", range: "512–850", c: GREEN }].map(z => (
                    <div key={z.label} className="flex items-center gap-1.5" style={{ fontSize: 10, color: z.c, fontFamily: "IBM Plex Mono" }}>
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: z.c }} />
                      {z.label} ({z.range})
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Summary */}
              <div className="rounded-lg p-5" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
                <div style={{ fontSize: 11, color: TEXT_MUTED, fontFamily: "IBM Plex Mono", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
                  Risk Summary
                </div>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: 12, color: TEXT_MUTED }}>Risk Tier</span>
                    <span className="rounded px-3 py-1" style={{ backgroundColor: riskTier?.color + "22", color: riskTier?.color, fontSize: 11, fontFamily: "IBM Plex Mono", fontWeight: 700 }}>
                      {riskTier?.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: 12, color: TEXT_MUTED }}>PD Confidence Interval</span>
                    <span style={{ fontSize: 12, color: TEXT_PRIMARY, fontFamily: "JetBrains Mono" }}>
                      {Math.max(0, pd - 2.3).toFixed(1)}% – {Math.min(100, pd + 2.3).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: 12, color: TEXT_MUTED }}>LGD Derivation</span>
                    <span style={{ fontSize: 12, color: TEXT_PRIMARY, fontFamily: "DM Sans" }}>
                      {form.creditHistory} → LGD = {(lgd * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="rounded p-3 mt-1" style={{ backgroundColor: "#0D1321", border: `1px solid ${BORDER}`, fontSize: 12, color: TEXT_MUTED, fontFamily: "DM Sans", lineHeight: 1.6 }}>
                    {decision?.label === "APPROVED"
                      ? `Applicant presents ${riskTier?.label?.toLowerCase()} credit risk with a score of ${score}. The PD of ${pd.toFixed(1)}% and expected loss of ₹${el.toFixed(0)} are within acceptable thresholds. Recommend standard approval with routine monitoring.`
                      : decision?.label === "REVIEW"
                        ? `Applicant requires manual review. Score of ${score} falls in the borderline zone. Elevated PD of ${pd.toFixed(1)}% warrants additional documentation and income verification before final decision.`
                        : `Application does not meet minimum credit requirements. Score of ${score} indicates ${riskTier?.label?.toLowerCase()} credit risk with PD of ${pd.toFixed(1)}%. Recommend rejection or requesting secured collateral.`
                    }
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
