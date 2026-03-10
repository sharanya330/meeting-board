"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchAgents, createTask } from "@/lib/api";

type Agent = {
    name: string;
    provider: string;
    role: string;
    specialization: string;
    avatar_color: string;
    avatar_emoji: string;
};

const TASK_EXAMPLES = [
    "Build a sentiment analysis REST API",
    "Design a recommendation engine for e-commerce",
    "Create a real-time stock price prediction system",
    "Build a document summarization pipeline",
    "Design a fraud detection ML system",
];

export default function BoardPage() {
    const router = useRouter();
    const [agents, setAgents] = useState<Agent[]>([]);
    const [selectedAgents, setSelectedAgents] = useState<string[]>([]);
    const [taskTitle, setTaskTitle] = useState("");
    const [taskDesc, setTaskDesc] = useState("");
    const [loading, setLoading] = useState(false);
    const [backendError, setBackendError] = useState(false);

    useEffect(() => {
        fetchAgents()
            .then((data) => {
                setAgents(data);
                setSelectedAgents(data.map((a: Agent) => a.name));
            })
            .catch(() => setBackendError(true));
    }, []);

    const toggleAgent = (name: string) => {
        setSelectedAgents((prev) =>
            prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
        );
    };

    const handleSubmit = async () => {
        if (!taskTitle.trim() || selectedAgents.length === 0) return;
        setLoading(true);
        try {
            const res = await createTask({
                title: taskTitle,
                description: taskDesc,
                selected_agents: selectedAgents,
            });
            router.push(`/board/${res.task_id}`);
        } catch {
            setBackendError(true);
            setLoading(false);
        }
    };

    return (
        <main style={{ minHeight: "100vh", padding: "0 0 80px" }}>
            {/* Nav */}
            <nav style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "20px 40px", borderBottom: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(7,7,18,0.8)", backdropFilter: "blur(20px)",
                position: "sticky", top: 0, zIndex: 100,
            }}>
                <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
                    <span style={{ fontSize: 22 }}>🏛️</span>
                    <span className="font-display" style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>AI Meeting Board</span>
                </Link>
                <Link href="/history">
                    <button className="btn-ghost" style={{ padding: "8px 16px", fontSize: 14 }}>History</button>
                </Link>
            </nav>

            <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 40px 0" }}>
                {backendError && (
                    <div style={{
                        background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)",
                        borderRadius: 12, padding: 16, marginBottom: 32, fontSize: 14, color: "#fb7185",
                    }}>
                        ⚠️ <strong>Backend not running.</strong> Start it with: <code style={{ fontFamily: "monospace" }}>cd backend && uvicorn main:app --reload</code>
                    </div>
                )}

                <h1 className="font-display" style={{ fontSize: 36, fontWeight: 800, marginBottom: 8 }}>
                    Configure Your Boardroom
                </h1>
                <p style={{ color: "var(--text-secondary)", marginBottom: 48, fontSize: 15 }}>
                    Define your task and select the AI agents to invite.
                </p>

                {/* Task Input */}
                <div className="glass" style={{ padding: 28, marginBottom: 24 }}>
                    <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: "var(--text-secondary)" }}>
                        📋 TASK DEFINITION
                    </h2>

                    <div style={{ marginBottom: 16 }}>
                        <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8, display: "block" }}>
                            Task Title *
                        </label>
                        <input
                            id="task-title-input"
                            value={taskTitle}
                            onChange={(e) => setTaskTitle(e.target.value)}
                            placeholder="e.g., Build a sentiment analysis API"
                            style={{
                                width: "100%", padding: "12px 16px", borderRadius: 10,
                                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                                color: "var(--text-primary)", fontSize: 15, outline: "none",
                                transition: "border-color 0.2s",
                            }}
                            onFocus={(e) => e.target.style.borderColor = "rgba(139,92,246,0.5)"}
                            onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                        />
                    </div>

                    {/* Examples */}
                    <div style={{ marginBottom: 20 }}>
                        <span style={{ fontSize: 12, color: "var(--text-muted)", marginRight: 8 }}>Quick examples:</span>
                        {TASK_EXAMPLES.map((ex) => (
                            <button key={ex} onClick={() => setTaskTitle(ex)} style={{
                                padding: "4px 10px", borderRadius: 6, margin: "4px 4px 0 0",
                                background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)",
                                color: "#a78bfa", fontSize: 12, cursor: "pointer",
                                transition: "all 0.2s ease",
                            }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(139,92,246,0.2)")}
                                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(139,92,246,0.1)")}
                            >
                                {ex}
                            </button>
                        ))}
                    </div>

                    <div>
                        <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8, display: "block" }}>
                            Additional Context (optional)
                        </label>
                        <textarea
                            value={taskDesc}
                            onChange={(e) => setTaskDesc(e.target.value)}
                            placeholder="Add any specific requirements, constraints, or context you want the agents to consider..."
                            rows={3}
                            style={{
                                width: "100%", padding: "12px 16px", borderRadius: 10,
                                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                                color: "var(--text-primary)", fontSize: 14, outline: "none", resize: "vertical",
                                fontFamily: "inherit",
                            }}
                            onFocus={(e) => e.target.style.borderColor = "rgba(139,92,246,0.5)"}
                            onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                        />
                    </div>
                </div>

                {/* Agent Selection */}
                <div className="glass" style={{ padding: 28, marginBottom: 32 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                        <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-secondary)" }}>
                            🤖 SELECT AGENTS ({selectedAgents.length}/{agents.length})
                        </h2>
                        <div style={{ display: "flex", gap: 8 }}>
                            <button onClick={() => setSelectedAgents(agents.map((a) => a.name))}
                                className="btn-ghost" style={{ padding: "6px 12px", fontSize: 12 }}>
                                Select All
                            </button>
                            <button onClick={() => setSelectedAgents([])}
                                className="btn-ghost" style={{ padding: "6px 12px", fontSize: 12 }}>
                                Clear
                            </button>
                        </div>
                    </div>

                    {agents.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)", fontSize: 14 }}>
                            {backendError ? "Backend offline — agent list unavailable" : "Loading agents..."}
                        </div>
                    ) : (
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
                            {agents.map((agent) => {
                                const selected = selectedAgents.includes(agent.name);
                                return (
                                    <button key={agent.name} onClick={() => toggleAgent(agent.name)} style={{
                                        display: "flex", alignItems: "center", gap: 12, padding: "14px 16px",
                                        borderRadius: 12, border: `1px solid ${selected ? agent.avatar_color + "60" : "rgba(255,255,255,0.08)"}`,
                                        background: selected ? `${agent.avatar_color}12` : "rgba(255,255,255,0.03)",
                                        cursor: "pointer", textAlign: "left", transition: "all 0.2s ease",
                                    }}>
                                        <div style={{
                                            width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
                                            background: `${agent.avatar_color}20`,
                                            border: `2px solid ${selected ? agent.avatar_color : "rgba(255,255,255,0.1)"}`,
                                            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
                                            boxShadow: selected ? `0 0 12px ${agent.avatar_color}40` : "none",
                                        }}>
                                            {agent.avatar_emoji}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: 13, fontWeight: 700, color: selected ? agent.avatar_color : "var(--text-primary)" }}>
                                                {agent.name}
                                            </div>
                                            <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{agent.role}</div>
                                        </div>
                                        <div style={{
                                            width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
                                            background: selected ? agent.avatar_color : "transparent",
                                            border: `2px solid ${selected ? agent.avatar_color : "rgba(255,255,255,0.2)"}`,
                                            display: "flex", alignItems: "center", justifyContent: "center",
                                        }}>
                                            {selected && <span style={{ fontSize: 10, color: "white", fontWeight: 700 }}>✓</span>}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Launch */}
                <div style={{ textAlign: "center" }}>
                    <button
                        id="launch-boardroom-btn"
                        onClick={handleSubmit}
                        disabled={loading || !taskTitle.trim() || selectedAgents.length === 0}
                        className="btn-primary"
                        style={{
                            padding: "16px 48px", fontSize: 16,
                            opacity: (!taskTitle.trim() || selectedAgents.length === 0) ? 0.5 : 1,
                            cursor: (!taskTitle.trim() || selectedAgents.length === 0) ? "not-allowed" : "pointer",
                        }}
                    >
                        {loading ? "🔄 Launching..." : "🚀 Launch Boardroom"}
                    </button>
                    <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 12 }}>
                        {selectedAgents.length} agents · 8 phases · ~3–5 minutes
                    </p>
                </div>
            </div>
        </main>
    );
}
