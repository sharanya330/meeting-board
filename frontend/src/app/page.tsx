"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

const AGENTS = [
  { name: "GPT-4o", emoji: "🟢", color: "#10a37f", role: "Research Lead", provider: "OpenAI" },
  { name: "Claude 3.7", emoji: "🟠", color: "#d97706", role: "Strategy & Ethics", provider: "Anthropic" },
  { name: "Gemini 1.5 Pro", emoji: "🔵", color: "#4285f4", role: "Multimodal Analysis", provider: "Google" },
  { name: "Llama 3.3", emoji: "🦙", color: "#0668e1", role: "Open-Source Dev", provider: "Meta" },
  { name: "Mistral Large", emoji: "🌪️", color: "#ff6b35", role: "Code Generation", provider: "Mistral AI" },
  { name: "Perplexity", emoji: "🔍", color: "#20c997", role: "Real-Time Research", provider: "Perplexity AI" },
  { name: "Grok 2", emoji: "⚡", color: "#9333ea", role: "Ideation", provider: "xAI" },
  { name: "DeepSeek R1", emoji: "🧮", color: "#e11d48", role: "Math Reasoning", provider: "DeepSeek" },
  { name: "Cohere Command", emoji: "📚", color: "#0891b2", role: "Enterprise RAG", provider: "Cohere" },
];

const PHASES = [
  { num: 1, name: "Research", icon: "🔬" },
  { num: 2, name: "Ideation", icon: "💡" },
  { num: 3, name: "Planning", icon: "🗺️" },
  { num: 4, name: "Development", icon: "⚙️" },
  { num: 5, name: "Training", icon: "🧠" },
  { num: 6, name: "Testing", icon: "🧪" },
  { num: 7, name: "Refinement", icon: "✨" },
  { num: 8, name: "Documentation", icon: "📄" },
];

const FEATURES = [
  { icon: "🤝", title: "Multi-Agent Boardroom", desc: "9 specialized AI models collaborate like a real team — debating, voting, and building together." },
  { icon: "🔄", title: "8-Phase Pipeline", desc: "Every task flows through Research → Ideation → Planning → Development → Testing → Documentation." },
  { icon: "🗳️", title: "Weighted Voting", desc: "Agents vote on decisions with weighted confidence. Deadlocks resolved by the Orchestrator." },
  { icon: "📦", title: "Artifact Management", desc: "Every phase produces real artifacts: reports, code, docs. Export as ZIP or individual files." },
  { icon: "⚡", title: "Real-Time Streaming", desc: "Watch agents think and respond live via WebSocket streaming. See the boardroom in action." },
  { icon: "🎮", title: "Human-in-the-Loop", desc: "Pause any phase, review outputs, and approve before advancing the pipeline." },
];

export default function Home() {
  const [activeAgent, setActiveAgent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveAgent((prev) => (prev + 1) % AGENTS.length);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  return (
    <main style={{ minHeight: "100vh" }}>
      {/* ── Nav ── */}
      <nav style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 40px", borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(7,7,18,0.8)", backdropFilter: "blur(20px)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 26 }}>🏛️</span>
          <span className="font-display" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)" }}>
            AI Meeting Board
          </span>
          <span className="badge badge-violet" style={{ marginLeft: 8 }}>BETA</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link href="/history">
            <button className="btn-ghost" style={{ padding: "8px 16px", fontSize: 14 }}>
              History
            </button>
          </Link>
          <Link href="/board">
            <button className="btn-primary" style={{ padding: "8px 20px", fontSize: 14 }}>
              Launch Boardroom →
            </button>
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ textAlign: "center", padding: "100px 40px 60px", maxWidth: 900, margin: "0 auto" }}>
        <div className="badge badge-cyan" style={{ marginBottom: 24, display: "inline-flex" }}>
          ✨ Zero Cost · Fully Local · 9 AI Agents
        </div>

        <h1 className="font-display gradient-text" style={{
          fontSize: "clamp(42px, 6vw, 72px)", fontWeight: 800,
          lineHeight: 1.1, marginBottom: 24, letterSpacing: "-0.02em",
        }}>
          Your AI Boardroom<br />is Ready to Meet
        </h1>

        <p style={{
          fontSize: 18, color: "var(--text-secondary)", lineHeight: 1.7,
          maxWidth: 620, margin: "0 auto 48px",
        }}>
          Submit any complex task and watch 9 specialized AI agents collaborate, debate, vote, and build complete solutions — research to documentation, fully automated.
        </p>

        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/board">
            <button className="btn-primary" style={{ padding: "14px 32px", fontSize: 16 }}>
              🚀 Start a Meeting
            </button>
          </Link>
          <a href="#how-it-works">
            <button className="btn-ghost" style={{ padding: "14px 32px", fontSize: 16 }}>
              How it works ↓
            </button>
          </a>
        </div>
      </section>

      {/* ── Live Agent Preview ── */}
      <section style={{ padding: "0 40px 80px", maxWidth: 1100, margin: "0 auto" }}>
        <div className="glass" style={{ padding: 32, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 10px #10b981" }} />
            <span style={{ fontSize: 13, color: "var(--text-secondary)", fontWeight: 500 }}>Live agent simulation preview</span>
          </div>

          <div style={{
            display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center",
          }}>
            {AGENTS.map((agent, i) => (
              <div key={agent.name} style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                padding: "16px 20px", borderRadius: 14, transition: "all 0.4s ease",
                background: activeAgent === i ? `${agent.color}18` : "rgba(255,255,255,0.03)",
                border: `1px solid ${activeAgent === i ? agent.color + "60" : "rgba(255,255,255,0.07)"}`,
                boxShadow: activeAgent === i ? `0 0 20px ${agent.color}30` : "none",
                transform: activeAgent === i ? "translateY(-4px) scale(1.05)" : "none",
                minWidth: 100,
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: "50%",
                  background: `${agent.color}25`,
                  border: `2px solid ${activeAgent === i ? agent.color : "rgba(255,255,255,0.1)"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 22,
                  boxShadow: activeAgent === i ? `0 0 16px ${agent.color}60` : "none",
                  transition: "all 0.4s ease",
                }}>
                  {agent.emoji}
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: activeAgent === i ? agent.color : "var(--text-secondary)" }}>{agent.name}</div>
                  <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>{agent.role}</div>
                </div>
                {activeAgent === i && (
                  <div style={{ display: "flex", gap: 3 }}>
                    {[0, 1, 2].map(d => (
                      <div key={d} className="typing-dot" style={{
                        width: 4, height: 4, borderRadius: "50%",
                        background: agent.color,
                      }} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pipeline Overview ── */}
      <section id="how-it-works" style={{ padding: "40px 40px 80px", maxWidth: 1100, margin: "0 auto" }}>
        <h2 className="font-display" style={{ fontSize: 32, fontWeight: 700, textAlign: "center", marginBottom: 8 }}>
          8-Phase Agent Pipeline
        </h2>
        <p style={{ textAlign: "center", color: "var(--text-secondary)", marginBottom: 48, fontSize: 15 }}>
          Every task runs through a structured DAG workflow
        </p>

        <div style={{
          display: "flex", gap: 0, overflowX: "auto", padding: "8px 0",
        }}>
          {PHASES.map((phase, i) => (
            <div key={phase.num} style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 110 }}>
              <div className="glass" style={{
                flex: 1, padding: "16px 12px", textAlign: "center", borderRadius: 12,
                background: `linear-gradient(135deg, rgba(139,92,246,${0.05 + i * 0.01}), rgba(59,130,246,${0.03 + i * 0.01}))`,
              }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>{phase.icon}</div>
                <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", marginBottom: 2 }}>P{phase.num}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{phase.name}</div>
              </div>
              {i < PHASES.length - 1 && (
                <div style={{ width: 20, textAlign: "center", color: "var(--text-muted)", fontSize: 12, flexShrink: 0 }}>→</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: "0 40px 80px", maxWidth: 1100, margin: "0 auto" }}>
        <h2 className="font-display" style={{ fontSize: 32, fontWeight: 700, textAlign: "center", marginBottom: 48 }}>
          Everything You Need
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
          {FEATURES.map((feat) => (
            <div key={feat.title} className="glass" style={{
              padding: 24, transition: "all 0.2s ease",
            }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.07)";
                (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.15)";
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.background = "";
                (e.currentTarget as HTMLDivElement).style.borderColor = "";
                (e.currentTarget as HTMLDivElement).style.transform = "";
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 12 }}>{feat.icon}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{feat.title}</h3>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ textAlign: "center", padding: "40px 40px 100px" }}>
        <div className="glass-bright" style={{ display: "inline-block", padding: "60px 80px", maxWidth: 700 }}>
          <h2 className="font-display gradient-text" style={{ fontSize: 36, fontWeight: 800, marginBottom: 16 }}>
            Ready to run your first meeting?
          </h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: 32, fontSize: 15 }}>
            Zero setup, zero cost. Your local AI boardroom is running.
          </p>
          <Link href="/board">
            <button className="btn-primary" style={{ padding: "16px 40px", fontSize: 16 }}>
              🏛️ Open the Boardroom
            </button>
          </Link>
        </div>
      </section>
    </main>
  );
}
