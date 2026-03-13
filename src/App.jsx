import { useState, useEffect, useCallback, Fragment } from "react";

const STORAGE_KEY = "ai-roadmap-tracker";

const defaultData = {
  baseline: {
    "AI/ML Technical Literacy": { current: 4, target: 8 },
    "Hands-On Coding (Python/AI)": { current: 4, target: 7 },
    "LLM & GenAI Proficiency": { current: 5, target: 9 },
    "AI Strategy & Business Case": { current: 6, target: 9 },
    "Industry Visibility (AI)": { current: 3, target: 8 },
    "AI Network & Community": { current: 3, target: 8 },
  },
  scorecard: {
    "Technical Skills (1-10)": { targets: [4, 6, 7, 8, 8.5, 9], actuals: [0, 0, 0, 0, 0, 0] },
    "AI Projects Shipped": { targets: [1, 2, 3, 4, 5, 6], actuals: [0, 0, 0, 0, 0, 0] },
    "Certifications Earned": { targets: [1, 2, 2, 3, 3, 4], actuals: [0, 0, 0, 0, 0, 0] },
    "Articles Published": { targets: [0, 2, 4, 6, 8, 10], actuals: [0, 0, 0, 0, 0, 0] },
    "Speaking Engagements": { targets: [0, 0, 1, 1, 2, 2], actuals: [0, 0, 0, 0, 0, 0] },
    "Business Impact ($K)": { targets: [0, 50, 150, 300, 400, 500], actuals: [0, 0, 0, 0, 0, 0] },
    "AI Network Size": { targets: [15, 30, 50, 70, 100, 130], actuals: [0, 0, 0, 0, 0, 0] },
    "Learning Hours/Week": { targets: [7, 7, 7, 6, 6, 5], actuals: [0, 0, 0, 0, 0, 0] },
  },
  phases: {
    "Phase 1: Build AI Foundations": {
      range: "Months 1-6",
      milestones: [
        { text: "Complete DeepLearning.AI Specialization (5 certificates)", done: false, deadline: "Month 3" },
        { text: "Complete Prompt Engineering Course", done: false, deadline: "Month 2" },
        { text: "Build 3 Python automation scripts for Stewart", done: false, deadline: "Month 4" },
        { text: "Earn AWS ML Specialty Certification", done: false, deadline: "Month 6" },
        { text: "Build RAG prototype on Stewart title documents", done: false, deadline: "Month 5" },
        { text: "Achieve 25+ AI-assisted tasks/week (4 consecutive weeks)", done: false, deadline: "Month 2" },
        { text: "Ship first AI project to production at Stewart", done: false, deadline: "Month 5" },
        { text: "Present AI Use Case Roadmap to COO (3 cases approved)", done: false, deadline: "Month 4" },
        { text: "Maintain 90%+ learning hour adherence (7 hrs/week)", done: false, deadline: "Ongoing" },
      ]
    },
    "Phase 2: Scale AI Impact": {
      range: "Months 7-18",
      milestones: [
        { text: "Complete Stanford CS229 self-study", done: false, deadline: "Month 12" },
        { text: "Earn MLOps certificate; deploy pipeline at Stewart", done: false, deadline: "Month 10" },
        { text: "Complete AI Ethics course; draft governance policy", done: false, deadline: "Month 9" },
        { text: "Build and deploy agentic AI workflow", done: false, deadline: "Month 15" },
        { text: "Earn GCP Professional ML Engineer certification", done: false, deadline: "Month 14" },
        { text: "Ship 3 more AI projects ($500K+ documented ROI)", done: false, deadline: "Month 18" },
        { text: "Publish 10 LinkedIn articles (500+ avg impressions)", done: false, deadline: "Month 18" },
        { text: "Deliver 1-2 speaking engagements", done: false, deadline: "Month 15" },
        { text: "Build network of 50+ AI practitioners", done: false, deadline: "Month 18" },
        { text: "Mentor 3 engineers through AI certification", done: false, deadline: "Month 18" },
      ]
    },
    "Phase 3: Establish AI Authority": {
      range: "Years 2-5",
      milestones: [
        { text: "Document $2M+ annual AI business impact", done: false, deadline: "Year 3" },
        { text: "Expand scope to enterprise AI strategy ownership", done: false, deadline: "Year 3" },
        { text: "Publish 30+ articles; complete 6+ talks", done: false, deadline: "Year 4" },
        { text: "Secure first board advisory role", done: false, deadline: "Year 3" },
        { text: "Build 10+ person AI/ML team at Stewart", done: false, deadline: "Year 4" },
        { text: "File AI patent or publish industry framework", done: false, deadline: "Year 5" },
      ]
    },
    "Phase 4: Architect Your Legacy": {
      range: "Years 5-10",
      milestones: [
        { text: "Select career path (C-Suite / Portfolio / Entrepreneur / Wind-Down)", done: false, deadline: "Year 5" },
        { text: "Achieve target role or income level for chosen path", done: false, deadline: "Year 7" },
        { text: "Maintain 5 hrs/week AI learning", done: false, deadline: "Ongoing" },
        { text: "Publish quarterly (4+ articles/year)", done: false, deadline: "Ongoing" },
        { text: "Attend 2 major AI conferences per year", done: false, deadline: "Ongoing" },
        { text: "Maintain 200+ AI professional network", done: false, deadline: "Year 8" },
      ]
    }
  },
  currentQuarter: 0,
  lastUpdated: null,
  weeklyLog: [],
  habits: [
    { id: 1, name: "Complete learning session (≥1 hr)", category: "Learning", color: "#2E75B6" },
    { id: 2, name: "Use AI tool for a work task", category: "Practice", color: "#2E8B57" },
    { id: 3, name: "Write code / build something AI-related", category: "Practice", color: "#2E8B57" },
    { id: 4, name: "Read AI article or paper", category: "Learning", color: "#2E75B6" },
    { id: 5, name: "LinkedIn post, comment, or connection", category: "Visibility", color: "#9B59B6" },
    { id: 6, name: "Work on current roadmap milestone", category: "Projects", color: "#D4772C" },
  ],
  habitLog: {}
};

function CircularProgress({ value, max, size = 80, stroke = 7, color = "#2E75B6" }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  const offset = circ * (1 - pct);
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: size * 0.22, fontWeight: 700, color: "#E8F0F8", fontFamily: "'DM Mono', monospace" }}>{Math.round(pct * 100)}%</span>
      </div>
    </div>
  );
}

function PhaseBar({ done, total, color }) {
  const pct = total > 0 ? (done / total) * 100 : 0;
  return (
    <div style={{ width: "100%", height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 3, transition: "width 0.6s ease" }} />
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(null);
  const [view, setView] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [editingCell, setEditingCell] = useState(null);
  const [tempVal, setTempVal] = useState("");
  const [logHours, setLogHours] = useState("");
  const [logActivity, setLogActivity] = useState("");
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitCategory, setNewHabitCategory] = useState("Learning");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setData({ ...defaultData, ...parsed });
      } else {
        setData(defaultData);
      }
    } catch {
      setData(defaultData);
    }
    setLoading(false);
  }, []);

  const save = useCallback((newData) => {
    const updated = { ...newData, lastUpdated: new Date().toISOString() };
    setData(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Save failed:", e);
    }
  }, []);

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#0C1B2E", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#5A8BC4", fontFamily: "'DM Mono', monospace", fontSize: 14 }}>Loading your roadmap...</div>
    </div>
  );

  const phaseColors = ["#2E75B6", "#2E8B57", "#D4772C", "#9B59B6"];
  const phaseKeys = Object.keys(data.phases);
  const totalMilestones = phaseKeys.reduce((s, k) => s + data.phases[k].milestones.length, 0);
  const doneMilestones = phaseKeys.reduce((s, k) => s + data.phases[k].milestones.filter(m => m.done).length, 0);

  const scorecardKeys = Object.keys(data.scorecard);
  const cq = data.currentQuarter;
  let scorecardOnTrack = 0;
  scorecardKeys.forEach(k => {
    if (data.scorecard[k].actuals[cq] >= data.scorecard[k].targets[cq] && data.scorecard[k].targets[cq] > 0) scorecardOnTrack++;
  });

  const baselineKeys = Object.keys(data.baseline);
  const avgBaseline = baselineKeys.reduce((s, k) => s + data.baseline[k].current, 0) / baselineKeys.length;
  const avgTarget = baselineKeys.reduce((s, k) => s + data.baseline[k].target, 0) / baselineKeys.length;

  const navItems = [
    { id: "dashboard", icon: "◉", label: "Dashboard" },
    { id: "scorecard", icon: "▦", label: "Scorecard" },
    { id: "phases", icon: "◈", label: "Milestones" },
    { id: "baseline", icon: "◎", label: "Self-Assessment" },
    { id: "habits", icon: "▣", label: "Daily Habits" },
    { id: "log", icon: "◆", label: "Weekly Log" },
  ];

  const card = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12,
    padding: 20,
  };

  function addLogEntry() {
    const hours = parseFloat(logHours);
    const activity = logActivity.trim();
    if (!hours || !activity) return;
    save({ ...data, weeklyLog: [{ date: new Date().toISOString(), hours, activity }, ...(data.weeklyLog || [])] });
    setLogHours("");
    setLogActivity("");
  }

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#0C1B2E 0%,#0F2440 40%,#0C1B2E 100%)", fontFamily: "'Inter',-apple-system,sans-serif", color: "#C8D8E8" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ padding: "24px 28px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, paddingBottom: 16 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#E8F0F8", letterSpacing: -0.5 }}>AI Leadership Roadmap</h1>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#5A7090", fontFamily: "'DM Mono',monospace" }}>
              {data.lastUpdated ? `Last updated ${new Date(data.lastUpdated).toLocaleDateString()}` : "Not yet updated"}
            </p>
          </div>
          <button onClick={() => { if (confirm("Reset all data to defaults?")) save(defaultData); }}
            style={{ padding: "6px 14px", fontSize: 11, background: "rgba(220,60,60,0.15)", color: "#E06060", border: "1px solid rgba(220,60,60,0.3)", borderRadius: 6, cursor: "pointer", fontFamily: "'DM Mono',monospace" }}>
            Reset
          </button>
        </div>
        <div style={{ display: "flex", gap: 4, overflowX: "auto" }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => setView(n.id)}
              style={{
                padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer",
                background: view === n.id ? "rgba(46,117,182,0.2)" : "transparent",
                color: view === n.id ? "#5AACF0" : "#5A7090",
                border: "none", borderBottom: view === n.id ? "2px solid #5AACF0" : "2px solid transparent",
                borderRadius: "6px 6px 0 0", transition: "all 0.2s", whiteSpace: "nowrap",
              }}>
              <span style={{ marginRight: 6 }}>{n.icon}</span>{n.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px 28px 40px" }}>

        {/* DASHBOARD */}
        {view === "dashboard" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
              {[
                { label: "Milestones", value: doneMilestones, max: totalMilestones, sub: `${doneMilestones}/${totalMilestones}`, color: "#2E75B6" },
                { label: `Q${cq + 1} On Track`, value: scorecardOnTrack, max: scorecardKeys.length, sub: `${scorecardOnTrack}/${scorecardKeys.length}`, color: "#2E8B57" },
                { label: "Avg Skill", value: avgBaseline, max: 10, sub: `${avgBaseline.toFixed(1)}/10`, color: "#D4772C", extra: `Target: ${avgTarget.toFixed(1)}` },
              ].map(({ label, value, max, sub, color, extra }) => (
                <div key={label} style={{ ...card, display: "flex", alignItems: "center", gap: 16 }}>
                  <CircularProgress value={value} max={max} size={72} color={color} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#94A8C4" }}>{label}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: "#E8F0F8", fontFamily: "'DM Mono',monospace" }}>{sub}</div>
                    {extra && <div style={{ fontSize: 10, color: "#5A7090" }}>{extra}</div>}
                  </div>
                </div>
              ))}
            </div>

            <div style={card}>
              <h3 style={{ margin: "0 0 16px", fontSize: 13, fontWeight: 600, color: "#94A8C4", textTransform: "uppercase", letterSpacing: 1, fontFamily: "'DM Mono',monospace" }}>Phase Progress</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {phaseKeys.map((k, i) => {
                  const p = data.phases[k];
                  const done = p.milestones.filter(m => m.done).length;
                  return (
                    <div key={k}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: phaseColors[i] }}>{k}</span>
                        <span style={{ fontSize: 12, color: "#5A7090", fontFamily: "'DM Mono',monospace" }}>{done}/{p.milestones.length} · {p.range}</span>
                      </div>
                      <PhaseBar done={done} total={p.milestones.length} color={phaseColors[i]} />
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#94A8C4", textTransform: "uppercase", letterSpacing: 1, fontFamily: "'DM Mono',monospace" }}>Q{cq + 1} Snapshot</h3>
                <div style={{ display: "flex", gap: 6 }}>
                  {[0, 1, 2, 3, 4, 5].map(q => (
                    <button key={q} onClick={() => save({ ...data, currentQuarter: q })}
                      style={{ width: 28, height: 28, borderRadius: 6, fontSize: 11, fontWeight: 600, background: cq === q ? "#2E75B6" : "rgba(255,255,255,0.05)", color: cq === q ? "#fff" : "#5A7090", border: cq === q ? "none" : "1px solid rgba(255,255,255,0.1)", cursor: "pointer", fontFamily: "'DM Mono',monospace" }}>
                      Q{q + 1}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: 10 }}>
                {scorecardKeys.map(k => {
                  const s = data.scorecard[k];
                  const actual = s.actuals[cq], target = s.targets[cq];
                  const pct = target > 0 ? Math.min(actual / target, 1.5) : (actual > 0 ? 1 : 0);
                  const color = pct >= 1 ? "#2E8B57" : pct >= 0.8 ? "#D4A72C" : "#C05050";
                  return (
                    <div key={k} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: 12 }}>
                      <div style={{ fontSize: 10, color: "#5A7090", marginBottom: 6, lineHeight: 1.3, minHeight: 26 }}>{k}</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color, fontFamily: "'DM Mono',monospace" }}>{actual}</div>
                      <div style={{ fontSize: 10, color: "#5A7090" }}>Target: {target}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SCORECARD */}
        {view === "scorecard" && (
          <div style={card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#E8F0F8" }}>Quarterly Scorecard</h3>
              <p style={{ margin: 0, fontSize: 11, color: "#5A7090" }}>Click any Actual cell to edit</p>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: "left", padding: "8px 12px", color: "#5A7090", borderBottom: "1px solid rgba(255,255,255,0.1)", fontFamily: "'DM Mono',monospace", fontSize: 11 }}>Metric</th>
                    {[1, 2, 3, 4, 5, 6].map(q => (
                      <th key={q} colSpan={2} style={{ textAlign: "center", padding: "8px 6px", color: "#5AACF0", borderBottom: "1px solid rgba(255,255,255,0.1)", fontFamily: "'DM Mono',monospace", fontSize: 11 }}>Q{q}</th>
                    ))}
                  </tr>
                  <tr>
                    <th style={{ padding: "4px 12px", borderBottom: "1px solid rgba(255,255,255,0.06)" }} />
                    {[0, 1, 2, 3, 4, 5].map(q => (
                      <Fragment key={q}>
                        <th style={{ textAlign: "center", padding: "4px", color: "#5A7090", borderBottom: "1px solid rgba(255,255,255,0.06)", fontSize: 9, fontFamily: "'DM Mono',monospace" }}>TGT</th>
                        <th style={{ textAlign: "center", padding: "4px", color: "#94A8C4", borderBottom: "1px solid rgba(255,255,255,0.06)", fontSize: 9, fontFamily: "'DM Mono',monospace" }}>ACT</th>
                      </Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {scorecardKeys.map((k, ri) => (
                    <tr key={k} style={{ background: ri % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent" }}>
                      <td style={{ padding: "10px 12px", fontWeight: 600, color: "#C8D8E8", whiteSpace: "nowrap", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>{k}</td>
                      {[0, 1, 2, 3, 4, 5].map(q => {
                        const s = data.scorecard[k];
                        const isEditing = editingCell?.key === k && editingCell?.q === q;
                        const met = s.actuals[q] >= s.targets[q] && s.targets[q] > 0;
                        return (
                          <Fragment key={q}>
                            <td style={{ textAlign: "center", padding: "8px 4px", color: "#5A7090", borderBottom: "1px solid rgba(255,255,255,0.04)", fontFamily: "'DM Mono',monospace" }}>{s.targets[q]}</td>
                            <td style={{ textAlign: "center", padding: "8px 2px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                              onClick={() => { if (!isEditing) { setEditingCell({ key: k, q }); setTempVal(String(s.actuals[q])); } }}>
                              {isEditing ? (
                                <input type="number" value={tempVal} autoFocus
                                  onChange={e => setTempVal(e.target.value)}
                                  onBlur={() => {
                                    const updated = JSON.parse(JSON.stringify(data));
                                    updated.scorecard[k].actuals[q] = parseFloat(tempVal) || 0;
                                    save(updated);
                                    setEditingCell(null);
                                  }}
                                  onKeyDown={e => { if (e.key === "Enter") e.target.blur(); }}
                                  style={{ width: 44, textAlign: "center", background: "rgba(46,117,182,0.3)", border: "1px solid #5AACF0", borderRadius: 4, color: "#E8F0F8", padding: "2px 4px", fontSize: 12, fontFamily: "'DM Mono',monospace", outline: "none" }}
                                />
                              ) : (
                                <span style={{ color: met ? "#2E8B57" : s.actuals[q] > 0 ? "#D4A72C" : "#5A7090", fontWeight: met ? 700 : 500, fontFamily: "'DM Mono',monospace", cursor: "pointer", padding: "2px 6px", borderRadius: 4, background: "rgba(255,255,255,0.03)" }}>
                                  {s.actuals[q]}
                                </span>
                              )}
                            </td>
                          </Fragment>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MILESTONES */}
        {view === "phases" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {phaseKeys.map((k, pi) => {
              const p = data.phases[k];
              const done = p.milestones.filter(m => m.done).length;
              return (
                <div key={k} style={{ ...card, borderLeft: `3px solid ${phaseColors[pi]}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: phaseColors[pi] }}>{k}</h3>
                      <span style={{ fontSize: 11, color: "#5A7090", fontFamily: "'DM Mono',monospace" }}>{p.range}</span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#E8F0F8", fontFamily: "'DM Mono',monospace" }}>{done}/{p.milestones.length}</span>
                  </div>
                  <PhaseBar done={done} total={p.milestones.length} color={phaseColors[pi]} />
                  <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 6 }}>
                    {p.milestones.map((m, mi) => (
                      <div key={mi}
                        onClick={() => {
                          const updated = JSON.parse(JSON.stringify(data));
                          updated.phases[k].milestones[mi].done = !m.done;
                          save(updated);
                        }}
                        style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 10px", background: m.done ? "rgba(46,139,87,0.08)" : "rgba(255,255,255,0.02)", borderRadius: 8, cursor: "pointer", transition: "all 0.2s", border: m.done ? "1px solid rgba(46,139,87,0.2)" : "1px solid transparent" }}>
                        <div style={{ width: 20, height: 20, borderRadius: 5, flexShrink: 0, marginTop: 1, background: m.done ? "#2E8B57" : "rgba(255,255,255,0.08)", border: m.done ? "none" : "1.5px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#fff", fontWeight: 700 }}>
                          {m.done ? "✓" : ""}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, color: m.done ? "#5A7090" : "#C8D8E8", textDecoration: m.done ? "line-through" : "none", lineHeight: 1.4 }}>{m.text}</div>
                          <div style={{ fontSize: 10, color: "#5A7090", fontFamily: "'DM Mono',monospace", marginTop: 2 }}>{m.deadline}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SELF-ASSESSMENT */}
        {view === "baseline" && (
          <div style={card}>
            <h3 style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 700, color: "#E8F0F8" }}>Self-Assessment</h3>
            <p style={{ margin: "0 0 20px", fontSize: 12, color: "#5A7090" }}>Rate yourself honestly. Revisit every quarter.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {baselineKeys.map(k => {
                const b = data.baseline[k];
                return (
                  <div key={k}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "#C8D8E8" }}>{k}</span>
                      <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 12 }}>
                        <span style={{ color: "#5AACF0" }}>{b.current}</span>
                        <span style={{ color: "#5A7090" }}> / </span>
                        <span style={{ color: "#2E8B57" }}>{b.target}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 10, color: "#5A7090", fontFamily: "'DM Mono',monospace", width: 12 }}>1</span>
                      <div style={{ flex: 1, position: "relative" }}>
                        <input type="range" min={1} max={10} step={0.5} value={b.current}
                          onChange={e => {
                            const updated = JSON.parse(JSON.stringify(data));
                            updated.baseline[k].current = parseFloat(e.target.value);
                            save(updated);
                          }}
                          style={{ width: "100%", appearance: "none", height: 6, borderRadius: 3, background: `linear-gradient(to right,#2E75B6 0%,#2E75B6 ${(b.current - 1) / 9 * 100}%,rgba(255,255,255,0.1) ${(b.current - 1) / 9 * 100}%,rgba(255,255,255,0.1) 100%)`, outline: "none", cursor: "pointer" }}
                        />
                        <div style={{ position: "absolute", left: `${(b.target - 1) / 9 * 100}%`, top: -3, width: 2, height: 12, background: "#2E8B57", borderRadius: 1, pointerEvents: "none" }} />
                      </div>
                      <span style={{ fontSize: 10, color: "#5A7090", fontFamily: "'DM Mono',monospace", width: 16 }}>10</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 20, padding: "12px 16px", background: "rgba(46,117,182,0.1)", borderRadius: 8, border: "1px solid rgba(46,117,182,0.2)" }}>
              <div style={{ fontSize: 12, color: "#5AACF0", fontWeight: 600 }}>Average Score</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "#E8F0F8", fontFamily: "'DM Mono',monospace" }}>
                {avgBaseline.toFixed(1)} <span style={{ fontSize: 14, color: "#5A7090" }}>/ {avgTarget.toFixed(1)} target</span>
              </div>
            </div>
          </div>
        )}

        {/* DAILY HABITS */}
        {view === "habits" && (() => {
          const today = new Date().toISOString().slice(0, 10);
          const habitLog = data.habitLog || {};
          const todayDone = new Set(habitLog[today] || []);

          // build last 7 days
          const last7 = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().slice(0, 10);
          });

          // streak for a habit: count consecutive days ending today
          function streak(habitId) {
            let count = 0;
            const d = new Date();
            while (true) {
              const key = d.toISOString().slice(0, 10);
              if ((habitLog[key] || []).includes(habitId)) {
                count++;
                d.setDate(d.getDate() - 1);
              } else break;
            }
            return count;
          }

          function toggleHabit(habitId) {
            const updated = JSON.parse(JSON.stringify(data));
            if (!updated.habitLog[today]) updated.habitLog[today] = [];
            const idx = updated.habitLog[today].indexOf(habitId);
            if (idx === -1) updated.habitLog[today].push(habitId);
            else updated.habitLog[today].splice(idx, 1);
            save(updated);
          }

          function removeHabit(habitId) {
            const updated = JSON.parse(JSON.stringify(data));
            updated.habits = updated.habits.filter(h => h.id !== habitId);
            save(updated);
          }

          function addHabit() {
            const name = newHabitName.trim();
            if (!name) return;
            const updated = JSON.parse(JSON.stringify(data));
            const maxId = updated.habits.reduce((m, h) => Math.max(m, h.id), 0);
            const catColors = { Learning: "#2E75B6", Practice: "#2E8B57", Visibility: "#9B59B6", Projects: "#D4772C", Other: "#5A7090" };
            updated.habits.push({ id: maxId + 1, name, category: newHabitCategory, color: catColors[newHabitCategory] || "#5A7090" });
            save(updated);
            setNewHabitName("");
          }

          const habits = data.habits || [];
          const completedToday = habits.filter(h => todayDone.has(h.id)).length;
          const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

          // --- dashboard stats ---
          // last 28 days for heatmap
          const last28 = Array.from({ length: 28 }, (_, i) => {
            const d = new Date(); d.setDate(d.getDate() - (27 - i));
            return d.toISOString().slice(0, 10);
          });

          // this week (Mon–today) vs last week completion rate
          const thisWeekDays = last7;
          const lastWeekDays = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(); d.setDate(d.getDate() - (13 - i));
            return d.toISOString().slice(0, 10);
          });
          const weekRate = (days) => {
            if (!habits.length) return 0;
            const total = days.reduce((s, d) => s + (habitLog[d] || []).length, 0);
            return Math.round(total / (days.length * habits.length) * 100);
          };
          const thisWeekRate = weekRate(thisWeekDays);
          const lastWeekRate = weekRate(lastWeekDays);
          const weekDelta = thisWeekRate - lastWeekRate;

          // best streak across all habits
          const bestStreak = habits.reduce((best, h) => Math.max(best, streak(h.id)), 0);
          const bestStreakHabit = habits.find(h => streak(h.id) === bestStreak);

          // total completions this week
          const weekTotal = last7.reduce((s, d) => s + (habitLog[d] || []).length, 0);

          // category breakdown this week
          const catTotals = {};
          last7.forEach(d => {
            (habitLog[d] || []).forEach(id => {
              const h = habits.find(x => x.id === id);
              if (h) catTotals[h.category] = (catTotals[h.category] || 0) + 1;
            });
          });
          const maxCat = Math.max(1, ...Object.values(catTotals));

          // heatmap intensity per day
          const heatIntensity = (d) => {
            if (!habits.length) return 0;
            return (habitLog[d] || []).length / habits.length;
          };

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {/* ── DASHBOARD ROW ── */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
                {/* Today */}
                <div style={{ ...card, display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ position: "relative", width: 64, height: 64, flexShrink: 0 }}>
                    <svg width={64} height={64} style={{ transform: "rotate(-90deg)" }}>
                      <circle cx={32} cy={32} r={26} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={6} />
                      <circle cx={32} cy={32} r={26} fill="none" stroke="#2E75B6" strokeWidth={6}
                        strokeDasharray={2 * Math.PI * 26}
                        strokeDashoffset={2 * Math.PI * 26 * (1 - (habits.length ? completedToday / habits.length : 0))}
                        strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.6s ease" }} />
                    </svg>
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#E8F0F8", fontFamily: "'DM Mono',monospace" }}>{Math.round(habits.length ? completedToday / habits.length * 100 : 0)}%</span>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "#94A8C4", fontWeight: 600, marginBottom: 2 }}>Today</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#E8F0F8", fontFamily: "'DM Mono',monospace" }}>{completedToday}/{habits.length}</div>
                    <div style={{ fontSize: 10, color: "#5A7090" }}>{new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</div>
                    {completedToday === habits.length && habits.length > 0 && <div style={{ fontSize: 10, color: "#2E8B57", fontWeight: 700, marginTop: 2 }}>Perfect day!</div>}
                  </div>
                </div>

                {/* This week */}
                <div style={{ ...card }}>
                  <div style={{ fontSize: 11, color: "#94A8C4", fontWeight: 600, marginBottom: 8 }}>This Week</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#E8F0F8", fontFamily: "'DM Mono',monospace" }}>{thisWeekRate}%</div>
                  <div style={{ fontSize: 10, color: weekDelta >= 0 ? "#2E8B57" : "#C05050", marginTop: 2, fontFamily: "'DM Mono',monospace" }}>
                    {weekDelta >= 0 ? "▲" : "▼"} {Math.abs(weekDelta)}% vs last week
                  </div>
                  <div style={{ marginTop: 8, height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ width: `${thisWeekRate}%`, height: "100%", background: "#2E75B6", borderRadius: 2, transition: "width 0.6s ease" }} />
                  </div>
                </div>

                {/* Best streak */}
                <div style={{ ...card }}>
                  <div style={{ fontSize: 11, color: "#94A8C4", fontWeight: 600, marginBottom: 8 }}>Best Streak</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#E8A020", fontFamily: "'DM Mono',monospace" }}>
                    {bestStreak > 0 ? `🔥 ${bestStreak}d` : "—"}
                  </div>
                  {bestStreakHabit && bestStreak > 0 && (
                    <div style={{ fontSize: 10, color: "#5A7090", marginTop: 4, lineHeight: 1.3 }}>{bestStreakHabit.name}</div>
                  )}
                </div>

                {/* Weekly completions */}
                <div style={{ ...card }}>
                  <div style={{ fontSize: 11, color: "#94A8C4", fontWeight: 600, marginBottom: 8 }}>Week Total</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#E8F0F8", fontFamily: "'DM Mono',monospace" }}>{weekTotal}</div>
                  <div style={{ fontSize: 10, color: "#5A7090", marginTop: 2 }}>check-ins this week</div>
                </div>
              </div>

              {/* ── HEATMAP (28 days) ── */}
              <div style={card}>
                <h3 style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 600, color: "#94A8C4", textTransform: "uppercase", letterSpacing: 1, fontFamily: "'DM Mono',monospace" }}>28-Day Activity</h3>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {last28.map(d => {
                    const pct = heatIntensity(d);
                    const isToday = d === today;
                    const bg = pct === 0 ? "rgba(255,255,255,0.05)"
                      : pct < 0.34 ? "rgba(46,117,182,0.3)"
                      : pct < 0.67 ? "rgba(46,117,182,0.6)"
                      : "#2E75B6";
                    const dt = new Date(d + "T12:00:00");
                    return (
                      <div key={d} title={`${d}: ${(habitLog[d] || []).length}/${habits.length} habits`}
                        style={{ width: 20, height: 20, borderRadius: 4, background: bg, border: isToday ? "1.5px solid #5AACF0" : "1px solid rgba(255,255,255,0.04)", cursor: "default", position: "relative" }}>
                        {isToday && <div style={{ position: "absolute", bottom: -14, left: "50%", transform: "translateX(-50%)", fontSize: 8, color: "#5AACF0", fontFamily: "'DM Mono',monospace", whiteSpace: "nowrap" }}>{dt.getDate()}</div>}
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 16 }}>
                  <span style={{ fontSize: 10, color: "#5A7090" }}>Less</span>
                  {["rgba(255,255,255,0.05)", "rgba(46,117,182,0.3)", "rgba(46,117,182,0.6)", "#2E75B6"].map((c, i) => (
                    <div key={i} style={{ width: 14, height: 14, borderRadius: 3, background: c, border: "1px solid rgba(255,255,255,0.06)" }} />
                  ))}
                  <span style={{ fontSize: 10, color: "#5A7090" }}>More</span>
                </div>
              </div>

              {/* ── CATEGORY BREAKDOWN ── */}
              {Object.keys(catTotals).length > 0 && (
                <div style={card}>
                  <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 600, color: "#94A8C4", textTransform: "uppercase", letterSpacing: 1, fontFamily: "'DM Mono',monospace" }}>This Week by Category</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {Object.entries(catTotals).sort((a, b) => b[1] - a[1]).map(([cat, count]) => {
                      const catColors = { Learning: "#2E75B6", Practice: "#2E8B57", Visibility: "#9B59B6", Projects: "#D4772C", Other: "#5A7090" };
                      const color = catColors[cat] || "#5A7090";
                      return (
                        <div key={cat}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                            <span style={{ fontSize: 12, color, fontWeight: 600 }}>{cat}</span>
                            <span style={{ fontSize: 11, color: "#5A7090", fontFamily: "'DM Mono',monospace" }}>{count} check-ins</span>
                          </div>
                          <div style={{ height: 5, background: "rgba(255,255,255,0.06)", borderRadius: 3, overflow: "hidden" }}>
                            <div style={{ width: `${(count / maxCat) * 100}%`, height: "100%", background: color, borderRadius: 3, transition: "width 0.6s ease" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Habit checklist */}
              <div style={card}>
                <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 600, color: "#94A8C4", textTransform: "uppercase", letterSpacing: 1, fontFamily: "'DM Mono',monospace" }}>Check In</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {habits.map(h => {
                    const done = todayDone.has(h.id);
                    const s = streak(h.id);
                    return (
                      <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, background: done ? `${h.color}18` : "rgba(255,255,255,0.03)", border: `1px solid ${done ? h.color + "40" : "rgba(255,255,255,0.06)"}`, transition: "all 0.2s" }}>
                        <div onClick={() => toggleHabit(h.id)} style={{ width: 22, height: 22, borderRadius: 6, flexShrink: 0, background: done ? h.color : "rgba(255,255,255,0.08)", border: done ? "none" : "1.5px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 13, color: "#fff", fontWeight: 700, transition: "all 0.2s" }}>
                          {done ? "✓" : ""}
                        </div>
                        <div style={{ flex: 1, cursor: "pointer" }} onClick={() => toggleHabit(h.id)}>
                          <div style={{ fontSize: 13, color: done ? "#8AAAC4" : "#C8D8E8", textDecoration: done ? "line-through" : "none", lineHeight: 1.4 }}>{h.name}</div>
                          <div style={{ fontSize: 10, color: h.color, fontFamily: "'DM Mono',monospace", marginTop: 1, opacity: 0.8 }}>{h.category}</div>
                        </div>
                        {s > 0 && (
                          <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 8px", background: "rgba(255,255,255,0.05)", borderRadius: 20, flexShrink: 0 }}>
                            <span style={{ fontSize: 12 }}>🔥</span>
                            <span style={{ fontSize: 11, fontWeight: 700, color: "#E8A020", fontFamily: "'DM Mono',monospace" }}>{s}</span>
                          </div>
                        )}
                        <button onClick={() => removeHabit(h.id)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.2)", cursor: "pointer", fontSize: 16, padding: "2px 4px", flexShrink: 0 }} title="Remove habit">×</button>
                      </div>
                    );
                  })}
                  {habits.length === 0 && (
                    <div style={{ textAlign: "center", padding: "24px 0", color: "#3A5070", fontSize: 13 }}>No habits yet — add one below.</div>
                  )}
                </div>

                {/* Add habit */}
                <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input type="text" placeholder="New habit..." value={newHabitName}
                    onChange={e => setNewHabitName(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") addHabit(); }}
                    style={{ flex: 1, minWidth: 180, padding: "8px 12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#E8F0F8", fontSize: 13, outline: "none" }} />
                  <select value={newHabitCategory} onChange={e => setNewHabitCategory(e.target.value)}
                    style={{ padding: "8px 10px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, color: "#C8D8E8", fontSize: 12, outline: "none", cursor: "pointer" }}>
                    {["Learning", "Practice", "Visibility", "Projects", "Other"].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button onClick={addHabit}
                    style={{ padding: "8px 16px", background: "#2E75B6", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
                    + Add
                  </button>
                </div>
              </div>

              {/* 7-day grid */}
              <div style={card}>
                <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 600, color: "#94A8C4", textTransform: "uppercase", letterSpacing: 1, fontFamily: "'DM Mono',monospace" }}>Last 7 Days</h3>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: "left", padding: "4px 8px 10px", color: "#5A7090", fontSize: 11, fontFamily: "'DM Mono',monospace", minWidth: 180 }}>Habit</th>
                        {last7.map(d => {
                          const dt = new Date(d + "T12:00:00");
                          return (
                            <th key={d} style={{ textAlign: "center", padding: "4px 6px 10px", minWidth: 38 }}>
                              <div style={{ fontSize: 9, color: d === today ? "#5AACF0" : "#5A7090", fontFamily: "'DM Mono',monospace", fontWeight: d === today ? 700 : 400 }}>{dayNames[dt.getDay()]}</div>
                              <div style={{ fontSize: 11, color: d === today ? "#5AACF0" : "#5A7090", fontFamily: "'DM Mono',monospace", fontWeight: d === today ? 700 : 400 }}>{dt.getDate()}</div>
                            </th>
                          );
                        })}
                        <th style={{ textAlign: "center", padding: "4px 8px 10px", color: "#5A7090", fontSize: 11, fontFamily: "'DM Mono',monospace" }}>Streak</th>
                      </tr>
                    </thead>
                    <tbody>
                      {habits.map((h, ri) => (
                        <tr key={h.id} style={{ background: ri % 2 === 0 ? "rgba(255,255,255,0.015)" : "transparent" }}>
                          <td style={{ padding: "8px 8px", fontSize: 12, color: "#C8D8E8" }}>
                            <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: h.color, marginRight: 8, flexShrink: 0 }} />
                            {h.name}
                          </td>
                          {last7.map(d => {
                            const done = (habitLog[d] || []).includes(h.id);
                            return (
                              <td key={d} style={{ textAlign: "center", padding: "8px 6px" }}>
                                <div style={{ width: 22, height: 22, borderRadius: 5, margin: "0 auto", background: done ? h.color : "rgba(255,255,255,0.05)", border: done ? "none" : "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff" }}>
                                  {done ? "✓" : ""}
                                </div>
                              </td>
                            );
                          })}
                          <td style={{ textAlign: "center", padding: "8px" }}>
                            {streak(h.id) > 0
                              ? <span style={{ fontSize: 12, fontWeight: 700, color: "#E8A020", fontFamily: "'DM Mono',monospace" }}>🔥{streak(h.id)}</span>
                              : <span style={{ fontSize: 11, color: "#3A5070", fontFamily: "'DM Mono',monospace" }}>—</span>
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })()}

        {/* WEEKLY LOG */}
        {view === "log" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={card}>
              <h3 style={{ margin: "0 0 12px", fontSize: 16, fontWeight: 700, color: "#E8F0F8" }}>Weekly Learning Log</h3>
              <p style={{ margin: "0 0 16px", fontSize: 12, color: "#5A7090" }}>Track your weekly AI learning hours and activities.</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input type="number" placeholder="Hours" min={0} max={40} step={0.5} value={logHours}
                  onChange={e => setLogHours(e.target.value)}
                  style={{ width: 70, padding: "8px 10px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 6, color: "#E8F0F8", fontSize: 13, fontFamily: "'DM Mono',monospace", outline: "none" }} />
                <input type="text" placeholder="What did you learn or build?" value={logActivity}
                  onChange={e => setLogActivity(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") addLogEntry(); }}
                  style={{ flex: 1, minWidth: 200, padding: "8px 12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 6, color: "#E8F0F8", fontSize: 13, outline: "none" }} />
                <button onClick={addLogEntry}
                  style={{ padding: "8px 18px", background: "#2E75B6", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600, fontSize: 13, whiteSpace: "nowrap" }}>
                  Add Entry
                </button>
              </div>
            </div>

            {(data.weeklyLog || []).length > 0 && (
              <div style={card}>
                <h4 style={{ margin: "0 0 12px", fontSize: 13, color: "#94A8C4", fontFamily: "'DM Mono',monospace" }}>
                  Total: {(data.weeklyLog || []).reduce((s, e) => s + e.hours, 0).toFixed(1)} hours logged
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {(data.weeklyLog || []).map((entry, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "rgba(255,255,255,0.02)", borderRadius: 8 }}>
                      <div style={{ width: 44, fontWeight: 700, color: "#5AACF0", fontFamily: "'DM Mono',monospace", fontSize: 14, textAlign: "center" }}>{entry.hours}h</div>
                      <div style={{ flex: 1, fontSize: 13, color: "#C8D8E8" }}>{entry.activity}</div>
                      <div style={{ fontSize: 10, color: "#5A7090", fontFamily: "'DM Mono',monospace", whiteSpace: "nowrap" }}>{new Date(entry.date).toLocaleDateString()}</div>
                      <button onClick={() => {
                        const updated = JSON.parse(JSON.stringify(data));
                        updated.weeklyLog.splice(i, 1);
                        save(updated);
                      }} style={{ background: "none", border: "none", color: "#5A7090", cursor: "pointer", fontSize: 16, padding: "2px 6px" }}>×</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
