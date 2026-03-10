/**
 * Zustand store for the boardroom state.
 */
import { create } from "zustand";

export type AgentInfo = {
    name: string;
    provider: string;
    role: string;
    specialization: string;
    avatar_color: string;
    avatar_emoji: string;
    weight: number;
};

export type Message = {
    id: string;
    agent: string;
    provider: string;
    avatar_color: string;
    avatar_emoji: string;
    message: string;
    phase: string;
    timestamp: number;
    type: "speaking" | "orchestrator";
};

export type Vote = {
    agent: string;
    choice: string;
    weight: number;
    reasoning: string;
};

export type VoteResult = {
    winner: string;
    breakdown: Record<string, number>;
    is_deadlock: boolean;
    override_by: string | null;
};

export type Artifact = {
    filename: string;
    size: number;
    preview?: string;
};

export type PipelinePhase =
    | "research" | "ideation" | "planning" | "development"
    | "training" | "testing" | "refinement" | "documentation";

const PHASE_LABELS: Record<string, string> = {
    research: "Research",
    ideation: "Ideation",
    planning: "Planning",
    development: "Development",
    training: "Training",
    testing: "Testing",
    refinement: "Refinement",
    documentation: "Documentation",
};

const PHASE_ORDER: PipelinePhase[] = [
    "research", "ideation", "planning", "development",
    "training", "testing", "refinement", "documentation",
];

type BoardroomState = {
    taskId: string | null;
    taskTitle: string;

    // Pipeline
    phases: PipelinePhase[];
    currentPhase: PipelinePhase | null;
    currentPhaseNum: number;
    completedPhases: Set<PipelinePhase>;
    pipelineStatus: "idle" | "running" | "paused" | "complete" | "error";

    // Agents
    agents: AgentInfo[];
    speakingAgent: string | null;
    thinkingAgent: string | null;

    // Discussion
    messages: Message[];

    // Voting
    currentVoteQuestion: string | null;
    currentVoteOptions: string[];
    votes: Vote[];
    voteResult: VoteResult | null;
    allVoteResults: Array<{ phase: string; result: VoteResult }>;

    // Artifacts
    artifacts: Artifact[];
    selectedArtifact: string | null;
    artifactContent: Record<string, string>;

    // Actions
    setTaskId: (id: string) => void;
    setTaskTitle: (title: string) => void;
    handleEvent: (event: unknown) => void;
    setPipelineStatus: (s: "idle" | "running" | "paused" | "complete" | "error") => void;
    setSelectedArtifact: (fn: string | null) => void;
    setArtifactContent: (fn: string, content: string) => void;
    reset: () => void;
};

let msgCounter = 0;

export const useBoardroomStore = create<BoardroomState>((set, get) => ({
    taskId: null,
    taskTitle: "",
    phases: PHASE_ORDER,
    currentPhase: null,
    currentPhaseNum: 0,
    completedPhases: new Set(),
    pipelineStatus: "idle",
    agents: [],
    speakingAgent: null,
    thinkingAgent: null,
    messages: [],
    currentVoteQuestion: null,
    currentVoteOptions: [],
    votes: [],
    voteResult: null,
    allVoteResults: [],
    artifacts: [],
    selectedArtifact: null,
    artifactContent: {},

    setTaskId: (id) => set({ taskId: id }),
    setTaskTitle: (title) => set({ taskTitle: title }),
    setPipelineStatus: (s) => set({ pipelineStatus: s }),
    setSelectedArtifact: (fn) => set({ selectedArtifact: fn }),
    setArtifactContent: (fn, content) =>
        set((s) => ({ artifactContent: { ...s.artifactContent, [fn]: content } })),

    handleEvent: (rawEvent: unknown) => {
        const event = rawEvent as Record<string, unknown>;
        const { type } = event;

        switch (type) {
            case "pipeline_start":
                set({
                    agents: (event.agents as AgentInfo[]) || [],
                    pipelineStatus: "running",
                    messages: [],
                    completedPhases: new Set(),
                    artifacts: [],
                    votes: [],
                    allVoteResults: [],
                });
                break;

            case "phase_change": {
                const prev = get().currentPhase;
                const completed = new Set(get().completedPhases);
                if (prev) completed.add(prev);
                set({
                    currentPhase: event.phase as PipelinePhase,
                    currentPhaseNum: (event.phase_num as number) || 0,
                    completedPhases: completed,
                    votes: [],
                    voteResult: null,
                    currentVoteQuestion: null,
                    currentVoteOptions: [],
                });
                break;
            }

            case "agent_thinking":
                set({ thinkingAgent: event.agent as string, speakingAgent: null });
                break;

            case "agent_speaking":
                set((s) => ({
                    speakingAgent: event.agent as string,
                    thinkingAgent: null,
                    messages: [
                        ...s.messages,
                        {
                            id: `msg-${++msgCounter}`,
                            agent: event.agent as string,
                            provider: event.provider as string,
                            avatar_color: (event.avatar_color as string) || "#6366f1",
                            avatar_emoji: (event.avatar_emoji as string) || "🤖",
                            message: event.message as string,
                            phase: event.phase as string,
                            timestamp: Date.now(),
                            type: event.agent === "Orchestrator" ? "orchestrator" : "speaking",
                        },
                    ],
                }));
                break;

            case "vote_start":
                set({
                    currentVoteQuestion: event.question as string,
                    currentVoteOptions: (event.options as string[]) || [],
                    votes: [],
                    voteResult: null,
                });
                break;

            case "vote_cast":
                set((s) => ({
                    votes: [
                        ...s.votes,
                        {
                            agent: event.agent as string,
                            choice: event.choice as string,
                            weight: event.weight as number,
                            reasoning: event.reasoning as string,
                        },
                    ],
                }));
                break;

            case "vote_result": {
                const result: VoteResult = {
                    winner: event.winner as string,
                    breakdown: (event.breakdown as Record<string, number>) || {},
                    is_deadlock: event.is_deadlock as boolean,
                    override_by: event.override_by as string | null,
                };
                const phase = get().currentPhase || "unknown";
                set((s) => ({
                    voteResult: result,
                    allVoteResults: [...s.allVoteResults, { phase, result }],
                }));
                break;
            }

            case "artifact_created":
                set((s) => {
                    const existing = s.artifacts.find((a) => a.filename === event.filename);
                    if (existing) return {};
                    return {
                        artifacts: [
                            ...s.artifacts,
                            {
                                filename: event.filename as string,
                                size: 0,
                                preview: event.preview as string,
                            },
                        ],
                    };
                });
                break;

            case "pipeline_paused":
                set({ pipelineStatus: "paused" });
                break;

            case "pipeline_resumed":
                set({ pipelineStatus: "running" });
                break;

            case "pipeline_complete": {
                const prev = get().currentPhase;
                const completed = new Set(get().completedPhases);
                if (prev) completed.add(prev);
                set({
                    pipelineStatus: "complete",
                    speakingAgent: null,
                    thinkingAgent: null,
                    completedPhases: completed,
                    currentPhase: null,
                });
                break;
            }

            default:
                break;
        }
    },

    reset: () =>
        set({
            taskId: null,
            taskTitle: "",
            currentPhase: null,
            currentPhaseNum: 0,
            completedPhases: new Set(),
            pipelineStatus: "idle",
            agents: [],
            speakingAgent: null,
            thinkingAgent: null,
            messages: [],
            currentVoteQuestion: null,
            currentVoteOptions: [],
            votes: [],
            voteResult: null,
            allVoteResults: [],
            artifacts: [],
            selectedArtifact: null,
            artifactContent: {},
        }),
}));

export { PHASE_LABELS, PHASE_ORDER };
