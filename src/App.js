import { useState, useEffect, useRef } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');`;

const modules = [
  { id: "overview", label: "City Overview", icon: "🏙️" },
  { id: "environment", label: "Environment", icon: "🌿" },
  { id: "health", label: "Healthcare", icon: "❤️" },
  { id: "transport", label: "Transport", icon: "🚌" },
  { id: "education", label: "Education", icon: "📚" },
  { id: "finance", label: "Finance", icon: "💰" },
];

const CITY = "NovaTech City";

function useAnimatedValue(target, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    const from = 0;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.round(from + (target - from) * p));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return val;
}

function Sparkline({ data, color = "#00e5a0", height = 36 }) {
  const w = 120, h = height;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * h;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <circle cx={pts.split(" ").pop().split(",")[0]} cy={pts.split(" ").pop().split(",")[1]} r="3" fill={color} />
    </svg>
  );
}

function StatCard({ label, value, unit = "", trend, spark, color = "#00e5a0", prefix = "" }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16,
      padding: "18px 20px",
      display: "flex",
      flexDirection: "column",
      gap: 8,
    }}>
      <span style={{ fontSize: 11, letterSpacing: 2, color: "#888", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace" }}>{label}</span>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Syne', sans-serif", color: "#f0f0f0", lineHeight: 1 }}>
          {prefix}{typeof value === "number" ? value.toLocaleString() : value}
        </span>
        <span style={{ fontSize: 13, color: "#666", marginBottom: 3 }}>{unit}</span>
        {trend !== undefined && (
          <span style={{ fontSize: 12, color: trend >= 0 ? "#00e5a0" : "#ff6b6b", marginBottom: 3 }}>
            {trend >= 0 ? "▲" : "▼"} {Math.abs(trend)}%
          </span>
        )}
      </div>
      {spark && <Sparkline data={spark} color={color} />}
    </div>
  );
}

function AlertBadge({ level, text }) {
  const colors = { critical: "#ff4545", warning: "#ffa940", info: "#00c2ff" };
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "10px 14px",
      background: colors[level] + "15",
      border: `1px solid ${colors[level]}40`,
      borderRadius: 10, marginBottom: 8
    }}>
      <div style={{ width: 7, height: 7, borderRadius: "50%", background: colors[level], flexShrink: 0 }} />
      <span style={{ fontSize: 13, color: "#ccc" }}>{text}</span>
      <span style={{
        marginLeft: "auto", fontSize: 10, padding: "2px 8px",
        background: colors[level] + "25", color: colors[level],
        borderRadius: 99, fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: 1
      }}>{level}</span>
    </div>
  );
}

function BarChart({ data, color = "#00e5a0", unit = "" }) {
  const max = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 80, fontSize: 12, color: "#888", textAlign: "right", fontFamily: "'JetBrains Mono', monospace", flexShrink: 0 }}>{d.label}</span>
          <div style={{ flex: 1, height: 8, background: "rgba(255,255,255,0.05)", borderRadius: 4, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 4,
              width: `${(d.value / max) * 100}%`,
              background: d.color || color,
              transition: "width 1s ease"
            }} />
          </div>
          <span style={{ fontSize: 12, color: "#aaa", fontFamily: "'JetBrains Mono', monospace", width: 50 }}>{d.value}{unit}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ segments, size = 120 }) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  let offset = 0;
  const r = 45, cx = 60, cy = 60, circ = 2 * Math.PI * r;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={size} height={size} viewBox="0 0 120 120">
        {segments.map((s, i) => {
          const dash = (s.value / total) * circ;
          const gap = circ - dash;
          const el = (
            <circle key={i} cx={cx} cy={cy} r={r}
              fill="none" stroke={s.color} strokeWidth="18"
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={-offset}
              style={{ transform: "rotate(-90deg)", transformOrigin: "60px 60px" }}
            />
          );
          offset += dash;
          return el;
        })}
        <circle cx={cx} cy={cy} r="33" fill="#0d0d0d" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {segments.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: "#aaa" }}>{s.label}</span>
            <span style={{ fontSize: 12, color: "#e0e0e0", marginLeft: "auto", fontFamily: "'JetBrains Mono', monospace" }}>{Math.round((s.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Syne', sans-serif", color: "#f5f5f5", margin: 0 }}>{title}</h2>
      <p style={{ fontSize: 13, color: "#666", margin: "4px 0 0", fontFamily: "'JetBrains Mono', monospace" }}>{subtitle}</p>
    </div>
  );
}

function Grid({ cols = 4, children }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 16, marginBottom: 24 }}>
      {children}
    </div>
  );
}

function Panel({ children, title, span = 1 }) {
  return (
    <div style={{
      gridColumn: `span ${span}`,
      background: "rgba(255,255,255,0.025)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16,
      padding: "20px 22px",
    }}>
      {title && <p style={{ fontSize: 11, letterSpacing: 2, color: "#555", textTransform: "uppercase", margin: "0 0 16px", fontFamily: "'JetBrains Mono', monospace" }}>{title}</p>}
      {children}
    </div>
  );
}

const spark = () => Array.from({ length: 12 }, () => Math.round(30 + Math.random() * 60));

export default function App() {
  const [active, setActive] = useState("overview");
  const [time, setTime] = useState(new Date());
  const [aiMsg, setAiMsg] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const pop = useAnimatedValue(2847391);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const sendToAI = async (question) => {
    if (!question.trim()) return;
    const userMsg = { role: "user", text: question };
    setChatHistory(h => [...h, userMsg]);
    setAiInput("");
    setAiLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are ARIA, the AI assistant for ${CITY}'s Smart City Command Center dashboard. You have access to real-time city metrics: Population 2.8M, AQI 42 (Good), Hospital Bed Occupancy 68%, Public Transit On-Time 87%, School Attendance 94%, City Budget Surplus 12.4%, Crime Index -8% YoY. Answer concisely in 2-3 sentences. Be data-driven and insightful.`,
          messages: [
            ...chatHistory.map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text })),
            { role: "user", content: question }
          ]
        })
      });
      const data = await res.json();
      const reply = data.content?.map(c => c.text || "").join("") || "No response.";
      setChatHistory(h => [...h, { role: "assistant", text: reply }]);
    } catch {
      setChatHistory(h => [...h, { role: "assistant", text: "Unable to reach ARIA. Please check your connection." }]);
    }
    setAiLoading(false);
  };

  const views = {
    overview: (
      <>
        <SectionHeader title="City Overview" subtitle="Real-time pulse of NovaTech City" />
        <Grid cols={4}>
          <StatCard label="Population" value={pop} trend={1.2} spark={spark()} color="#00e5a0" />
          <StatCard label="Air Quality Index" value={42} unit="AQI" trend={-3} spark={spark()} color="#00c2ff" />
          <StatCard label="Energy Demand" value={4821} unit="MW" trend={2.1} spark={spark()} color="#ffa940" />
          <StatCard label="City Score" value={87} unit="/ 100" trend={0.8} spark={spark()} color="#c084fc" />
        </Grid>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 24 }}>
          <Panel title="Active Alerts">
            <AlertBadge level="critical" text="Sector 7 water pressure below threshold — dispatch team recommended" />
            <AlertBadge level="warning" text="Transit Line 3 running 12 min delayed due to signal fault at Junction 9" />
            <AlertBadge level="info" text="Annual City Budget review scheduled for Monday, 09:00 AM" />
            <AlertBadge level="info" text="Air quality forecast: moderate winds expected to improve AQI by evening" />
          </Panel>
          <Panel title="Domain Health">
            {[
              { label: "Healthcare", value: 92, color: "#ff6b9d" },
              { label: "Transport", value: 87, color: "#00c2ff" },
              { label: "Education", value: 94, color: "#ffa940" },
              { label: "Environment", value: 78, color: "#00e5a0" },
              { label: "Finance", value: 88, color: "#c084fc" },
            ].map(d => (
              <div key={d.label} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: "#888" }}>{d.label}</span>
                  <span style={{ fontSize: 12, color: d.color, fontFamily: "'JetBrains Mono', monospace" }}>{d.value}%</span>
                </div>
                <div style={{ height: 5, background: "rgba(255,255,255,0.05)", borderRadius: 3 }}>
                  <div style={{ height: "100%", width: `${d.value}%`, background: d.color, borderRadius: 3, transition: "width 1s" }} />
                </div>
              </div>
            ))}
          </Panel>
        </div>
        <Panel title="Sector Map Status">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 8 }}>
            {["N1", "N2", "N3", "S1", "S2", "S3", "E1", "E2", "E3", "W1", "W2", "W3", "C1", "C2", "C3", "C4", "C5", "C6"].map((s, i) => {
              const ok = [0, 2, 4, 5, 7, 9, 10, 12, 13, 14, 17].includes(i);
              const warn = [1, 6, 15].includes(i);
              return (
                <div key={s} style={{
                  padding: "10px 0", textAlign: "center",
                  borderRadius: 8, fontSize: 11, fontFamily: "'JetBrains Mono', monospace",
                  background: ok ? "#00e5a010" : warn ? "#ffa94015" : "#ff454515",
                  border: `1px solid ${ok ? "#00e5a040" : warn ? "#ffa94040" : "#ff454540"}`,
                  color: ok ? "#00e5a0" : warn ? "#ffa940" : "#ff4545",
                }}>{s}</div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
            {[["#00e5a0", "Normal (11)"], ["#ffa940", "Warning (3)"], ["#ff4545", "Alert (4)"]].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
                <span style={{ fontSize: 11, color: "#666" }}>{l}</span>
              </div>
            ))}
          </div>
        </Panel>
      </>
    ),

    environment: (
      <>
        <SectionHeader title="Environment & Sustainability" subtitle="Air, water, energy and green metrics" />
        <Grid cols={4}>
          <StatCard label="AQI" value={42} unit="Good" trend={-3} spark={spark()} color="#00e5a0" />
          <StatCard label="CO₂ Emissions" value={12.4} unit="MT/yr" trend={-5} spark={spark()} color="#ffa940" />
          <StatCard label="Green Cover" value={38} unit="%" trend={2} spark={spark()} color="#4ade80" />
          <StatCard label="Renewable Energy" value={61} unit="%" trend={7} spark={spark()} color="#00c2ff" />
        </Grid>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
          <Panel title="Pollutant Breakdown (μg/m³)">
            <BarChart data={[
              { label: "PM2.5", value: 18, color: "#ff6b6b" },
              { label: "PM10", value: 34, color: "#ffa940" },
              { label: "NO₂", value: 22, color: "#c084fc" },
              { label: "SO₂", value: 8, color: "#00c2ff" },
              { label: "Ozone", value: 45, color: "#00e5a0" },
            ]} />
          </Panel>
          <Panel title="Energy Mix">
            <DonutChart segments={[
              { label: "Solar", value: 34, color: "#ffa940" },
              { label: "Wind", value: 27, color: "#00c2ff" },
              { label: "Hydro", value: 18, color: "#4ade80" },
              { label: "Natural Gas", value: 14, color: "#888" },
              { label: "Other", value: 7, color: "#c084fc" },
            ]} />
          </Panel>
        </div>
        <Panel title="Monthly Sustainability Scores">
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 100 }}>
            {[72, 74, 69, 77, 80, 78, 83, 81, 85, 87, 88, 91].map((v, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ width: "100%", background: `rgba(0,229,160,${0.3 + (v - 60) / 60})`, borderRadius: "4px 4px 0 0", height: `${(v / 100) * 90}px`, transition: "height 1s" }} />
                <span style={{ fontSize: 9, color: "#555", fontFamily: "'JetBrains Mono', monospace" }}>
                  {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"][i]}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </>
    ),

    health: (
      <>
        <SectionHeader title="Healthcare System" subtitle="City-wide health infrastructure metrics" />
        <Grid cols={4}>
          <StatCard label="Hospital Occupancy" value={68} unit="%" trend={-2} spark={spark()} color="#ff6b9d" />
          <StatCard label="Emergency Calls" value={314} unit="/ day" trend={5} spark={spark()} color="#ff4545" />
          <StatCard label="Vaccination Rate" value={89} unit="%" trend={1} spark={spark()} color="#00e5a0" />
          <StatCard label="Avg Wait Time" value={18} unit="min" trend={-8} spark={spark()} color="#00c2ff" />
        </Grid>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
          <Panel title="Facility Status">
            {[
              { name: "City General Hospital", beds: 840, occ: 71, status: "Normal" },
              { name: "North Medical Center", beds: 520, occ: 58, status: "Normal" },
              { name: "East Clinic Hub", beds: 280, occ: 88, status: "High Load" },
              { name: "Emergency Response Unit", beds: 120, occ: 95, status: "Critical" },
            ].map((h, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 13, color: "#ccc" }}>{h.name}</span>
                  <span style={{
                    fontSize: 10, padding: "2px 8px", borderRadius: 99,
                    background: h.status === "Normal" ? "#00e5a010" : h.status === "High Load" ? "#ffa94015" : "#ff454515",
                    color: h.status === "Normal" ? "#00e5a0" : h.status === "High Load" ? "#ffa940" : "#ff4545",
                    fontFamily: "'JetBrains Mono', monospace"
                  }}>{h.status}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3 }}>
                    <div style={{
                      height: "100%", width: `${h.occ}%`, borderRadius: 3, transition: "width 1s",
                      background: h.occ > 90 ? "#ff4545" : h.occ > 80 ? "#ffa940" : "#00e5a0"
                    }} />
                  </div>
                  <span style={{ fontSize: 11, color: "#666", fontFamily: "'JetBrains Mono', monospace" }}>{h.occ}%</span>
                </div>
              </div>
            ))}
          </Panel>
          <Panel title="Disease Surveillance (cases/10k)">
            <BarChart data={[
              { label: "Respiratory", value: 42, color: "#ff6b9d" },
              { label: "Cardiovasc.", value: 28, color: "#ff4545" },
              { label: "Diabetes", value: 31, color: "#ffa940" },
              { label: "Mental Hlth", value: 19, color: "#c084fc" },
              { label: "Infectious", value: 11, color: "#00c2ff" },
            ]} />
          </Panel>
        </div>
      </>
    ),

    transport: (
      <>
        <SectionHeader title="Transport & Mobility" subtitle="Transit networks, traffic and commute data" />
        <Grid cols={4}>
          <StatCard label="On-Time Rate" value={87} unit="%" trend={2} spark={spark()} color="#00c2ff" />
          <StatCard label="Daily Riders" value={1240000} trend={4} spark={spark()} color="#c084fc" />
          <StatCard label="Traffic Congestion" value={34} unit="%" trend={-6} spark={spark()} color="#ffa940" />
          <StatCard label="EV Fleet %" value={43} unit="%" trend={12} spark={spark()} color="#00e5a0" />
        </Grid>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
          <Panel title="Transit Line Status">
            {[
              { line: "Metro Line 1", route: "Airport ↔ Central", status: "On Time", delay: 0 },
              { line: "Metro Line 2", route: "North ↔ South Hub", status: "On Time", delay: 0 },
              { line: "Metro Line 3", route: "East ↔ West End", status: "Delayed", delay: 12 },
              { line: "Bus Rapid 1", route: "City Ring Route", status: "On Time", delay: 0 },
              { line: "Bus Rapid 2", route: "University Circuit", status: "On Time", delay: 0 },
              { line: "Tram T1", route: "Old Town Loop", status: "Suspended", delay: 45 },
            ].map((t, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "10px 0",
                borderBottom: "1px solid rgba(255,255,255,0.04)"
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
                  background: t.status === "On Time" ? "#00e5a0" : t.status === "Delayed" ? "#ffa940" : "#ff4545"
                }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, color: "#ccc", margin: 0 }}>{t.line}</p>
                  <p style={{ fontSize: 11, color: "#555", margin: 0 }}>{t.route}</p>
                </div>
                {t.delay > 0 && <span style={{ fontSize: 11, color: "#ffa940", fontFamily: "'JetBrains Mono', monospace" }}>+{t.delay}m</span>}
              </div>
            ))}
          </Panel>
          <Panel title="Mode Share">
            <DonutChart segments={[
              { label: "Metro / Rail", value: 38, color: "#00c2ff" },
              { label: "Bus", value: 28, color: "#c084fc" },
              { label: "Private Car", value: 19, color: "#888" },
              { label: "Bicycle", value: 9, color: "#00e5a0" },
              { label: "Walking", value: 6, color: "#ffa940" },
            ]} />
          </Panel>
        </div>
      </>
    ),

    education: (
      <>
        <SectionHeader title="Education System" subtitle="Schools, enrollment and performance metrics" />
        <Grid cols={4}>
          <StatCard label="Enrollment" value={418200} trend={3} spark={spark()} color="#ffa940" />
          <StatCard label="Attendance Rate" value={94} unit="%" trend={1} spark={spark()} color="#00e5a0" />
          <StatCard label="Graduation Rate" value={91} unit="%" trend={2} spark={spark()} color="#c084fc" />
          <StatCard label="Teacher Ratio" value="1:24" trend={-1} spark={spark()} color="#00c2ff" />
        </Grid>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
          <Panel title="Performance by District">
            <BarChart data={[
              { label: "Central", value: 88, color: "#ffa940" },
              { label: "North", value: 82, color: "#ffa940" },
              { label: "South", value: 79, color: "#ffa940" },
              { label: "East", value: 91, color: "#00e5a0" },
              { label: "West", value: 76, color: "#ff6b6b" },
            ]} unit="%" />
          </Panel>
          <Panel title="Enrollment by Level">
            <DonutChart segments={[
              { label: "Primary (K–5)", value: 38, color: "#ffa940" },
              { label: "Middle (6–8)", value: 22, color: "#ff6b9d" },
              { label: "High School", value: 25, color: "#c084fc" },
              { label: "Vocational", value: 8, color: "#00c2ff" },
              { label: "Special Ed", value: 7, color: "#00e5a0" },
            ]} />
          </Panel>
        </div>
        <Panel title="Program Funding Allocation (₹ Crore)">
          <BarChart data={[
            { label: "Infrastructure", value: 245, color: "#c084fc" },
            { label: "Digital Tools", value: 187, color: "#00c2ff" },
            { label: "Teacher Training", value: 134, color: "#ffa940" },
            { label: "Scholarships", value: 98, color: "#00e5a0" },
            { label: "Special Programs", value: 62, color: "#ff6b9d" },
          ]} />
        </Panel>
      </>
    ),

    finance: (
      <>
        <SectionHeader title="City Finance" subtitle="Budget, revenue, spending and fiscal health" />
        <Grid cols={4}>
          <StatCard label="Annual Budget" value={48200} unit="Cr" prefix="₹" trend={6} spark={spark()} color="#c084fc" />
          <StatCard label="Revenue Collected" value={91} unit="%" trend={3} spark={spark()} color="#00e5a0" />
          <StatCard label="Surplus" value={12.4} unit="%" trend={2} spark={spark()} color="#ffa940" />
          <StatCard label="Debt Ratio" value={18} unit="%" trend={-4} spark={spark()} color="#00c2ff" />
        </Grid>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
          <Panel title="Expenditure Breakdown">
            <DonutChart segments={[
              { label: "Infrastructure", value: 32, color: "#c084fc" },
              { label: "Healthcare", value: 24, color: "#ff6b9d" },
              { label: "Education", value: 20, color: "#ffa940" },
              { label: "Public Safety", value: 12, color: "#ff4545" },
              { label: "Administration", value: 8, color: "#888" },
              { label: "Other", value: 4, color: "#00e5a0" },
            ]} />
          </Panel>
          <Panel title="Revenue Sources">
            <BarChart data={[
              { label: "Property Tax", value: 38, color: "#c084fc" },
              { label: "State Grants", value: 27, color: "#00c2ff" },
              { label: "Business Tax", value: 18, color: "#ffa940" },
              { label: "Fees & Fines", value: 10, color: "#00e5a0" },
              { label: "Other", value: 7, color: "#888" },
            ]} unit="%" />
          </Panel>
        </div>
        <Panel title="5-Year Budget Trend (₹ Crore)">
          <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 100 }}>
            {[
              { yr: "2021", rev: 38000, exp: 36200 },
              { yr: "2022", rev: 40500, exp: 39100 },
              { yr: "2023", rev: 43200, exp: 41800 },
              { yr: "2024", rev: 45800, exp: 43000 },
              { yr: "2025", rev: 48200, exp: 44800 },
            ].map((d, i) => {
              const max = 50000;
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ display: "flex", gap: 2, alignItems: "flex-end", height: 90 }}>
                    <div style={{ width: 14, background: "#c084fc80", borderRadius: "3px 3px 0 0", height: `${(d.rev / max) * 90}px`, transition: "height 1s" }} />
                    <div style={{ width: 14, background: "#ffa94080", borderRadius: "3px 3px 0 0", height: `${(d.exp / max) * 90}px`, transition: "height 1s" }} />
                  </div>
                  <span style={{ fontSize: 10, color: "#555" }}>{d.yr}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            {[["#c084fc", "Revenue"], ["#ffa940", "Expenditure"]].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
                <span style={{ fontSize: 11, color: "#666" }}>{l}</span>
              </div>
            ))}
          </div>
        </Panel>
      </>
    ),
  };

  return (
    <>
      <style>{FONTS}</style>
      <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#f0f0f0", fontFamily: "'Syne', sans-serif" }}>

        {/* Top Bar */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 32px", height: 60,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(255,255,255,0.02)",
          position: "sticky", top: 0, zIndex: 100,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg, #00e5a0, #00c2ff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🏙️</div>
            <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: 0.5 }}>{CITY}</span>
            <span style={{ fontSize: 11, color: "#444", fontFamily: "'JetBrains Mono', monospace" }}>COMMAND CENTER</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00e5a0", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 11, color: "#00e5a0", fontFamily: "'JetBrains Mono', monospace" }}>LIVE</span>
            </div>
            <span style={{ fontSize: 11, color: "#555", fontFamily: "'JetBrains Mono', monospace" }}>
              {time.toLocaleDateString()} · {time.toLocaleTimeString()}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", minHeight: "calc(100vh - 60px)" }}>
          {/* Sidebar */}
          <div style={{ width: 220, flexShrink: 0, padding: "24px 16px", borderRight: "1px solid rgba(255,255,255,0.05)", display: "flex", flexDirection: "column", gap: 4 }}>
            {modules.map(m => (
              <button key={m.id} onClick={() => setActive(m.id)} style={{
                all: "unset", display: "flex", alignItems: "center", gap: 10,
                padding: "10px 14px", borderRadius: 10, cursor: "pointer",
                background: active === m.id ? "rgba(0,229,160,0.1)" : "transparent",
                border: `1px solid ${active === m.id ? "rgba(0,229,160,0.2)" : "transparent"}`,
                color: active === m.id ? "#00e5a0" : "#666",
                fontSize: 13, transition: "all 0.2s",
              }}>
                <span style={{ fontSize: 16 }}>{m.icon}</span>
                {m.label}
              </button>
            ))}

            {/* ARIA Chat */}
            <div style={{ marginTop: "auto", paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <p style={{ fontSize: 10, letterSpacing: 2, color: "#444", fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>ARIA AI ASSISTANT</p>
              <div style={{
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 12, padding: 12, minHeight: 80, maxHeight: 180, overflowY: "auto", marginBottom: 8
              }}>
                {chatHistory.length === 0 && (
                  <p style={{ fontSize: 11, color: "#444", margin: 0 }}>Ask ARIA anything about the city...</p>
                )}
                {chatHistory.map((m, i) => (
                  <div key={i} style={{ marginBottom: 6 }}>
                    <span style={{ fontSize: 10, color: m.role === "user" ? "#00c2ff" : "#00e5a0", fontFamily: "'JetBrains Mono', monospace" }}>
                      {m.role === "user" ? "YOU" : "ARIA"}
                    </span>
                    <p style={{ fontSize: 11, color: "#bbb", margin: "2px 0 0", lineHeight: 1.5 }}>{m.text}</p>
                  </div>
                ))}
                {aiLoading && <p style={{ fontSize: 11, color: "#555", margin: 0 }}>Thinking...</p>}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <input
                  value={aiInput}
                  onChange={e => setAiInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendToAI(aiInput)}
                  placeholder="Ask ARIA..."
                  style={{
                    flex: 1, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 8, padding: "7px 10px", fontSize: 11, color: "#e0e0e0",
                    outline: "none", fontFamily: "'JetBrains Mono', monospace"
                  }}
                />
                <button onClick={() => sendToAI(aiInput)} style={{
                  background: "#00e5a020", border: "1px solid #00e5a040", borderRadius: 8,
                  color: "#00e5a0", fontSize: 14, padding: "0 10px", cursor: "pointer"
                }}>↑</button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div style={{ flex: 1, padding: "32px 36px", overflowY: "auto" }}>
            {views[active]}
          </div>
        </div>

        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.3; }
          }
        `}</style>
      </div>
    </>
  );
}