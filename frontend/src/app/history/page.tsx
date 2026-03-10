"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { listTasks, listArtifacts } from "@/lib/api";

type Task = {
    id: string;
    title: string;
    description: string;
    status: string;
    selected_agents: string[] | null;
};

export default function HistoryPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [artifactCounts, setArtifactCounts] = useState<Record<string, number>>({});

    useEffect(() => {
        listTasks()
            .then(async (data) => {
                setTasks(data);
                // Load artifact counts for each task
                const counts: Record<string, number> = {};
                await Promise.all(
                    data.map(async (task: Task) => {
                        try {
                            const arts = await listArtifacts(task.id);
                            counts[task.id] = arts.length;
                        } catch {
                            counts[task.id] = 0;
                        }
                    })
                );
                setArtifactCounts(counts);
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    return (
        <main style={{ minHeight: "100vh" }}>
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
                <Link href="/board">
                    <button className="btn-primary" style={{ padding: "8px 20px", fontSize: 14 }}>
                        + New Meeting
                    </button>
                </Link>
            </nav>

            <div style={{ maxWidth: 900, margin: "0 auto", padding: "48px 40px" }}>
                <h1 className="font-display" style={{ fontSize: 36, fontWeight: 800, marginBottom: 8 }}>
                    Meeting History
                </h1>
                <p style={{ color: "var(--text-secondary)", marginBottom: 48, fontSize: 15 }}>
                    All your past boardroom sessions and generated artifacts.
                </p>

                {loading && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="glass shimmer" style={{ padding: 24, height: 88, borderRadius: 16 }} />
                        ))}
                    </div>
                )}

                {!loading && tasks.length === 0 && (
                    <div style={{ textAlign: "center", padding: "80px 40px" }}>
                        <div style={{ fontSize: 64, marginBottom: 16 }}>📋</div>
                        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>No meetings yet</h2>
                        <p style={{ color: "var(--text-secondary)", marginBottom: 32, fontSize: 14 }}>
                            Start your first meeting to see it here.
                        </p>
                        <Link href="/board">
                            <button className="btn-primary" style={{ padding: "12px 28px" }}>
                                🚀 Start a Meeting
                            </button>
                        </Link>
                    </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {tasks.map((task) => (
                        <div key={task.id} className="glass" style={{
                            padding: "20px 24px", transition: "all 0.2s ease",
                        }}
                            onMouseEnter={(e) => {
                                (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.07)";
                                (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.15)";
                            }}
                            onMouseLeave={(e) => {
                                (e.currentTarget as HTMLDivElement).style.background = "";
                                (e.currentTarget as HTMLDivElement).style.borderColor = "";
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                                        <span style={{ fontSize: 12, fontFamily: "monospace", color: "var(--text-muted)", background: "rgba(255,255,255,0.05)", padding: "2px 6px", borderRadius: 4 }}>
                                            #{task.id}
                                        </span>
                                        <span className="badge badge-green" style={{ fontSize: 10 }}>Ready</span>
                                        {artifactCounts[task.id] > 0 && (
                                            <span className="badge badge-blue" style={{ fontSize: 10 }}>
                                                {artifactCounts[task.id]} artifacts
                                            </span>
                                        )}
                                    </div>
                                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                        {task.title}
                                    </h3>
                                    {task.description && (
                                        <p style={{ fontSize: 13, color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                            {task.description}
                                        </p>
                                    )}
                                    {task.selected_agents && (
                                        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                                            {task.selected_agents.length} agents selected
                                        </p>
                                    )}
                                </div>
                                <Link href={`/board/${task.id}`}>
                                    <button className="btn-primary" style={{ padding: "8px 16px", fontSize: 13, whiteSpace: "nowrap" }}>
                                        Open →
                                    </button>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
