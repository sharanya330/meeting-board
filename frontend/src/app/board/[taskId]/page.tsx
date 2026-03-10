"use client";
import { useEffect, useRef } from "react";
import { useBoardroomStore, PHASE_LABELS, PHASE_ORDER } from "@/store/boardroomStore";
import { useBoardroomWS } from "@/lib/ws";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getArtifactContent, exportZip } from "@/lib/api";

// ── Agent Grid ──────────────────────────────────────────────────────────────
function AgentGrid() {
    const { agents, speakingAgent, thinkingAgent, currentPhase } = useBoardroomStore();

    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", padding: "20px 0" }}>
            {/* Orchestrator */}
            <div style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                padding: "12px 14px", borderRadius: 14, minWidth: 90,
                background: speakingAgent === "Orchestrator" ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${speakingAgent === "Orchestrator" ? "rgba(99,102,241,0.5)" : "rgba(255,255,255,0.07)"}`,
                transition: "all 0.3s ease",
            }}>
                <div style={{
                    width: 46, height: 46, borderRadius: "50%",
                    background: "rgba(99,102,241,0.2)",
                    border: `2px solid ${speakingAgent === "Orchestrator" ? "#6366f1" : "rgba(255,255,255,0.1)"}`,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                    boxShadow: speakingAgent === "Orchestrator" ? "0 0 20px rgba(99,102,241,0.6)" : "none",
                }}
                    className={speakingAgent === "Orchestrator" ? "speaking-pulse" : ""}
                    style={{ "--pulse-color": "rgba(99,102,241,0.7)" } as React.CSSProperties}
                >
                    🎯
                </div>
                <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: speakingAgent === "Orchestrator" ? "#818cf8" : "var(--text-secondary)" }}>
                        Orchestrator
                    </div>
                    <div style={{ fontSize: 9, color: "var(--text-muted)" }}>System</div>
                </div>
            </div>

            {agents.map((agent) => {
                const isSpeaking = speakingAgent === agent.name;
                const isThinking = thinkingAgent === agent.name;
                return (
                    <div key={agent.name} style={{
                        display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                        padding: "12px 14px", borderRadius: 14, minWidth: 90,
                        background: isSpeaking ? `${agent.avatar_color}15` : "rgba(255,255,255,0.03)",
                        border: `1px solid ${isSpeaking ? agent.avatar_color + "60" : "rgba(255,255,255,0.07)"}`,
                        transition: "all 0.3s ease",
                    }}>
                        <div
                            className={isSpeaking ? "speaking-pulse" : isThinking ? "thinking-pulse" : ""}
                            style={{
                                "--pulse-color": agent.avatar_color + "aa",
                                width: 46, height: 46, borderRadius: "50%",
                                background: `${agent.avatar_color}20`,
                                border: `2px solid ${isSpeaking ? agent.avatar_color : isThinking ? agent.avatar_color + "60" : "rgba(255,255,255,0.1)"}`,
                                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                                boxShadow: isSpeaking ? `0 0 20px ${agent.avatar_color}60` : "none",
                            } as React.CSSProperties}
                        >
                            {agent.avatar_emoji}
                        </div>
                        <div style={{ textAlign: "center" }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: isSpeaking ? agent.avatar_color : "var(--text-secondary)" }}>
                                {agent.name.split(" ")[0]}
                            </div>
                            <div style={{ fontSize: 9, color: "var(--text-muted)" }}>{agent.role.split(" ")[0]}</div>
                        </div>
                        {isThinking && (
                            <div style={{ display: "flex", gap: 2 }}>
                                {[0, 1, 2].map((d) => (
                                    <div key={d} className="typing-dot" style={{
                                        width: 3, height: 3, borderRadius: "50%", background: agent.avatar_color,
                                    }} />
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

// ── Pipeline Tracker ────────────────────────────────────────────────────────
function PipelineTracker() {
    const { currentPhase, completedPhases, currentPhaseNum } = useBoardroomStore();
    const progress = (currentPhaseNum / 8) * 100;

    return (
        <div className="glass" style={{ padding: "16px 20px" }}>
            {/* Progress bar */}
            <div style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 600 }}>Pipeline Progress</span>
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        {currentPhaseNum > 0 ? `Phase ${currentPhaseNum}/8` : "Waiting..."}
                    </span>
                </div>
                <div style={{ height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden" }}>
                    <div style={{
                        height: "100%", borderRadius: 99,
                        background: "linear-gradient(90deg, #8b5cf6, #3b82f6, #06b6d4)",
                        width: `${progress}%`,
                        transition: "width 0.6s ease",
                    }} />
                </div>
            </div>

            {/* Phase dots */}
            <div style={{ display: "flex", alignItems: "center", gap: 4, overflowX: "auto" }}>
                {PHASE_ORDER.map((phase, i) => {
                    const isDone = completedPhases.has(phase as any);
                    const isActive = currentPhase === phase;
                    return (
                        <div key={phase} style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                            <div style={{
                                display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                            }}>
                                <div style={{
                                    width: 28, height: 28, borderRadius: "50%",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 12, fontWeight: 700,
                                    background: isDone
                                        ? "rgba(16,185,129,0.2)"
                                        : isActive
                                            ? "rgba(139,92,246,0.2)"
                                            : "rgba(255,255,255,0.05)",
                                    border: `2px solid ${isDone ? "#10b981" : isActive ? "#8b5cf6" : "rgba(255,255,255,0.1)"}`,
                                    color: isDone ? "#10b981" : isActive ? "#a78bfa" : "var(--text-muted)",
                                    boxShadow: isActive ? "0 0 12px rgba(139,92,246,0.5)" : "none",
                                    transition: "all 0.3s ease",
                                }}
                                    className={isActive ? "phase-active" : ""}
                                >
                                    {isDone ? "✓" : i + 1}
                                </div>
                                <span style={{ fontSize: 9, color: isActive ? "#a78bfa" : isDone ? "#10b981" : "var(--text-muted)", fontWeight: isActive ? 700 : 400 }}>
                                    {PHASE_LABELS[phase]?.slice(0, 4)}
                                </span>
                            </div>
                            {i < PHASE_ORDER.length - 1 && (
                                <div style={{
                                    width: 20, height: 1, marginBottom: 14,
                                    background: isDone ? "rgba(16,185,129,0.4)" : "rgba(255,255,255,0.08)",
                                    transition: "background 0.3s ease",
                                }} />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ── Discussion Feed ─────────────────────────────────────────────────────────
function DiscussionFeed() {
    const { messages, currentPhase } = useBoardroomStore();
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length]);

    return (
        <div style={{
            flex: 1, overflowY: "auto", padding: "16px",
            display: "flex", flexDirection: "column", gap: 12,
        }}>
            {messages.length === 0 && (
                <div style={{
                    textAlign: "center", padding: "60px 24px",
                    color: "var(--text-muted)", fontSize: 14,
                }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🏛️</div>
                    <div>Boardroom is ready. Waiting for agents to speak...</div>
                </div>
            )}

            {messages.map((msg) => {
                const isOrchestrator = msg.agent === "Orchestrator";
                return (
                    <div key={msg.id} className="message-slide" style={{
                        display: "flex", gap: 10, alignItems: "flex-start",
                    }}>
                        <div style={{
                            width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                            background: `${msg.avatar_color}20`,
                            border: `1px solid ${msg.avatar_color}50`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 16, marginTop: 2,
                        }}>
                            {msg.avatar_emoji}
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                                <span style={{ fontSize: 12, fontWeight: 700, color: msg.avatar_color }}>
                                    {msg.agent}
                                </span>
                                <span style={{
                                    fontSize: 10, padding: "1px 6px", borderRadius: 99,
                                    background: "rgba(255,255,255,0.06)",
                                    color: "var(--text-muted)", textTransform: "capitalize",
                                }}>
                                    {PHASE_LABELS[msg.phase] || msg.phase}
                                </span>
                                <span style={{ fontSize: 10, color: "var(--text-muted)", marginLeft: "auto" }}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </span>
                            </div>

                            <div style={{
                                background: isOrchestrator
                                    ? "rgba(99,102,241,0.08)"
                                    : "rgba(255,255,255,0.04)",
                                border: `1px solid ${isOrchestrator ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.07)"}`,
                                borderRadius: "4px 12px 12px 12px",
                                padding: "10px 14px",
                                fontSize: 13,
                                color: "var(--text-primary)",
                                lineHeight: 1.6,
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-word",
                            }}>
                                {/* Render markdown-ish bold */}
                                <MessageContent text={msg.message} />
                            </div>
                        </div>
                    </div>
                );
            })}
            <div ref={endRef} />
        </div>
    );
}

function MessageContent({ text }: { text: string }) {
    // Simple bold/code rendering
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
        <>
            {parts.map((part, i) => {
                if (part.startsWith("**") && part.endsWith("**")) {
                    return <strong key={i} style={{ color: "var(--text-primary)", fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
                }
                if (part.startsWith("`") && part.endsWith("`")) {
                    return <code key={i} className="font-mono" style={{
                        background: "rgba(255,255,255,0.08)", padding: "1px 5px", borderRadius: 4, fontSize: 12,
                    }}>{part.slice(1, -1)}</code>;
                }
                return <span key={i}>{part}</span>;
            })}
        </>
    );
}

// ── Voting Panel ────────────────────────────────────────────────────────────
function VotingPanel() {
    const { currentVoteQuestion, currentVoteOptions, votes, voteResult } = useBoardroomStore();

    if (!currentVoteQuestion) return null;

    const totalWeight = votes.reduce((sum, v) => sum + v.weight, 0);
    const tally: Record<string, number> = {};
    votes.forEach((v) => { tally[v.choice] = (tally[v.choice] || 0) + v.weight; });
    const maxTally = Math.max(...Object.values(tally), 0.001);

    return (
        <div className="glass" style={{ padding: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 8 }}>
                🗳️ LIVE VOTE
            </div>
            <div style={{ fontSize: 13, color: "var(--text-primary)", marginBottom: 12, lineHeight: 1.4 }}>
                {currentVoteQuestion}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {currentVoteOptions.map((opt) => {
                    const weight = tally[opt] || 0;
                    const pct = maxTally > 0 ? (weight / maxTally) * 100 : 0;
                    const isWinner = voteResult?.winner === opt;
                    return (
                        <div key={opt}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                <span style={{ fontSize: 12, fontWeight: 600, color: isWinner ? "#34d399" : "var(--text-secondary)" }}>
                                    {isWinner ? "✓ " : ""}{opt}
                                </span>
                                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                                    {weight.toFixed(1)}w
                                </span>
                            </div>
                            <div style={{ height: 6, background: "rgba(255,255,255,0.07)", borderRadius: 99, overflow: "hidden" }}>
                                <div className="vote-bar-fill" style={{
                                    height: "100%", borderRadius: 99,
                                    background: isWinner ? "#10b981" : "rgba(139,92,246,0.5)",
                                    width: `${pct}%`,
                                }} />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent votes */}
            {votes.length > 0 && (
                <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {votes.slice(-8).map((v, i) => (
                        <div key={i} style={{
                            fontSize: 10, padding: "2px 6px", borderRadius: 6,
                            background: "rgba(255,255,255,0.05)", color: "var(--text-muted)",
                        }}>
                            {v.agent.split(" ")[0]} → {v.choice}
                        </div>
                    ))}
                </div>
            )}

            {voteResult && (
                <div style={{
                    marginTop: 12, padding: "8px 12px", borderRadius: 8,
                    background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)",
                }}>
                    <span style={{ fontSize: 12, color: "#34d399", fontWeight: 600 }}>
                        ✅ Decision: {voteResult.winner}
                        {voteResult.is_deadlock && " (Orchestrator override)"}
                    </span>
                </div>
            )}
        </div>
    );
}

// ── Artifact Drawer ─────────────────────────────────────────────────────────
function ArtifactPanel({ taskId }: { taskId: string }) {
    const { artifacts, selectedArtifact, artifactContent, setSelectedArtifact, setArtifactContent } = useBoardroomStore();

    const loadArtifact = async (filename: string) => {
        setSelectedArtifact(filename);
        if (!artifactContent[filename]) {
            const content = await getArtifactContent(taskId, filename);
            setArtifactContent(filename, content);
        }
    };

    const ICONS: Record<string, string> = {
        "research": "🔬", "ideation": "💡", "planning": "🗺️",
        "implementation": "⚙️", "training": "🧠", "test": "🧪",
        "refinement": "✨", "readme": "📄",
    };

    const getIcon = (filename: string) => {
        const lower = filename.toLowerCase();
        for (const [k, v] of Object.entries(ICONS)) {
            if (lower.includes(k)) return v;
        }
        return "📄";
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)" }}>
                📦 ARTIFACTS ({artifacts.length})
            </div>

            {artifacts.length === 0 ? (
                <div style={{ fontSize: 12, color: "var(--text-muted)", padding: "12px 0" }}>
                    Artifacts will appear as phases complete.
                </div>
            ) : (
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        {artifacts.map((art) => (
                            <button key={art.filename} onClick={() => loadArtifact(art.filename)} style={{
                                display: "flex", alignItems: "center", gap: 8, padding: "8px 10px",
                                borderRadius: 8, border: `1px solid ${selectedArtifact === art.filename ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.07)"}`,
                                background: selectedArtifact === art.filename ? "rgba(139,92,246,0.1)" : "rgba(255,255,255,0.03)",
                                cursor: "pointer", textAlign: "left", transition: "all 0.2s",
                            }}>
                                <span style={{ fontSize: 14 }}>{getIcon(art.filename)}</span>
                                <span style={{ fontSize: 11, color: "var(--text-secondary)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                    {art.filename}
                                </span>
                            </button>
                        ))}
                    </div>

                    {selectedArtifact && artifactContent[selectedArtifact] && (
                        <div style={{
                            background: "rgba(0,0,0,0.4)", borderRadius: 8,
                            border: "1px solid rgba(255,255,255,0.06)",
                            padding: 12, maxHeight: 300, overflowY: "auto",
                        }}>
                            <pre className="font-mono" style={{
                                fontSize: 11, color: "var(--text-secondary)", whiteSpace: "pre-wrap",
                                wordBreak: "break-word", lineHeight: 1.6, margin: 0,
                            }}>
                                {artifactContent[selectedArtifact]}
                            </pre>
                        </div>
                    )}

                    <button onClick={() => exportZip(taskId)} className="btn-primary" style={{
                        padding: "8px 16px", fontSize: 12, marginTop: 4,
                    }}>
                        ⬇️ Export as ZIP
                    </button>
                </>
            )}
        </div>
    );
}

// ── Human Controls ──────────────────────────────────────────────────────────
function HumanControls({ sendAction }: { sendAction: (a: "pause" | "resume" | "stop") => void }) {
    const { pipelineStatus } = useBoardroomStore();

    const statusColors: Record<string, string> = {
        idle: "#555577", running: "#10b981", paused: "#f59e0b", complete: "#6366f1", error: "#ef4444",
    };

    const statusLabels: Record<string, string> = {
        idle: "Idle", running: "Running", paused: "⏸ Paused", complete: "✅ Complete", error: "❌ Error",
    };

    return (
        <div className="glass" style={{
            padding: "12px 20px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
        }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
                <div style={{
                    width: 8, height: 8, borderRadius: "50%",
                    background: statusColors[pipelineStatus] || "#555",
                    boxShadow: `0 0 8px ${statusColors[pipelineStatus] || "#555"}`,
                    animation: pipelineStatus === "running" ? "speakingPulse 2s ease-in-out infinite" : "none",
                }} />
                <span style={{ fontSize: 13, color: "var(--text-secondary)", fontWeight: 600 }}>
                    {statusLabels[pipelineStatus] || pipelineStatus}
                </span>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
                {pipelineStatus === "running" && (
                    <button onClick={() => sendAction("pause")} className="btn-ghost" style={{ padding: "6px 14px", fontSize: 13 }}>
                        ⏸ Pause
                    </button>
                )}
                {pipelineStatus === "paused" && (
                    <button onClick={() => sendAction("resume")} className="btn-primary" style={{ padding: "6px 14px", fontSize: 13 }}>
                        ▶ Resume
                    </button>
                )}
            </div>
        </div>
    );
}

// ── Main Boardroom Page ─────────────────────────────────────────────────────
export default function BoardroomPage() {
    const params = useParams();
    const taskId = params.taskId as string;
    const { taskTitle, pipelineStatus, currentPhase } = useBoardroomStore();
    const { sendAction } = useBoardroomWS(taskId);

    return (
        <main style={{ height: "100vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {/* Top bar */}
            <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "12px 24px", borderBottom: "1px solid rgba(255,255,255,0.07)",
                background: "rgba(7,7,18,0.9)", backdropFilter: "blur(20px)",
                flexShrink: 0, gap: 16, flexWrap: "wrap",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Link href="/" style={{ textDecoration: "none", fontSize: 20 }}>🏛️</Link>
                    <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", lineHeight: 1.2 }}>
                            {taskTitle || "AI Boardroom"}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Task: {taskId}</div>
                    </div>
                    {currentPhase && (
                        <div className="badge badge-violet">
                            {PHASE_LABELS[currentPhase]}
                        </div>
                    )}
                    {pipelineStatus === "complete" && (
                        <div className="badge badge-green">Pipeline Complete ✅</div>
                    )}
                </div>

                <HumanControls sendAction={sendAction} />
            </div>

            {/* Board layout */}
            <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
                {/* Left sidebar */}
                <div style={{
                    width: 260, borderRight: "1px solid rgba(255,255,255,0.06)",
                    background: "rgba(7,7,18,0.6)", padding: 16,
                    display: "flex", flexDirection: "column", gap: 16, overflowY: "auto", flexShrink: 0,
                }}>
                    <ArtifactPanel taskId={taskId} />
                </div>

                {/* Center: agents + discussion */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
                    {/* Pipeline tracker */}
                    <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
                        <PipelineTracker />
                    </div>

                    {/* Agent grid */}
                    <div style={{
                        borderBottom: "1px solid rgba(255,255,255,0.06)",
                        background: "rgba(0,0,0,0.2)", flexShrink: 0, padding: "4px 16px",
                    }}>
                        <AgentGrid />
                    </div>

                    {/* Discussion feed */}
                    <DiscussionFeed />
                </div>

                {/* Right sidebar: voting */}
                <div style={{
                    width: 260, borderLeft: "1px solid rgba(255,255,255,0.06)",
                    background: "rgba(7,7,18,0.6)", padding: 16,
                    display: "flex", flexDirection: "column", gap: 16, overflowY: "auto", flexShrink: 0,
                }}>
                    <VotingPanel />

                    {/* Quick stats */}
                    <div className="glass" style={{ padding: 14 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 10 }}>
                            📊 SESSION STATS
                        </div>
                        <StatsPanel />
                    </div>
                </div>
            </div>
        </main>
    );
}

function StatsPanel() {
    const { messages, artifacts, allVoteResults, currentPhaseNum, agents } = useBoardroomStore();
    const stats = [
        { label: "Messages", value: messages.length, color: "#8b5cf6" },
        { label: "Agents", value: agents.length + 1, color: "#3b82f6" },
        { label: "Phases done", value: currentPhaseNum > 0 ? currentPhaseNum - 1 : 0, color: "#10b981" },
        { label: "Votes cast", value: allVoteResults.length, color: "#f59e0b" },
        { label: "Artifacts", value: artifacts.length, color: "#06b6d4" },
    ];

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {stats.map((s) => (
                <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{s.label}</span>
                    <span style={{
                        fontSize: 13, fontWeight: 700, color: s.color,
                        background: `${s.color}15`, padding: "2px 8px", borderRadius: 6,
                    }}>
                        {s.value}
                    </span>
                </div>
            ))}
        </div>
    );
}
