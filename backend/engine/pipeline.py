"""
Pipeline runner — executes the 8-phase DAG, streaming events via a callback.
"""
import asyncio
import json
import os
from typing import Callable, Awaitable
from engine.orchestrator import Orchestrator, PHASE_ORDER
from engine.voting import VotingEngine
from storage.artifacts import ArtifactStore


Event = dict  # typed dict alias
EventCallback = Callable[[Event], Awaitable[None]]


class PipelineRunner:
    def __init__(self, task_id: str, task_title: str, selected_agents: list[str] | None = None):
        self.task_id = task_id
        self.task_title = task_title
        self.orchestrator = Orchestrator(selected_agents)
        self.voting_engine = VotingEngine()
        self.artifact_store = ArtifactStore(task_id)
        self._paused = False
        self._stopped = False

    def pause(self):
        self._paused = True

    def resume(self):
        self._paused = False

    def stop(self):
        self._stopped = True

    async def _wait_if_paused(self, emit: EventCallback):
        while self._paused and not self._stopped:
            await emit({"type": "pipeline_paused"})
            await asyncio.sleep(1)

    async def run(self, emit: EventCallback):
        """Run the full 8-phase pipeline, streaming events via emit callback."""
        context = {"task_title": self.task_title}

        await emit({
            "type": "pipeline_start",
            "task_id": self.task_id,
            "task_title": self.task_title,
            "phases": PHASE_ORDER,
            "agents": [a.to_dict() for a in self.orchestrator.get_all_selected_agents()],
        })

        for phase in PHASE_ORDER:
            if self._stopped:
                break
            await self._wait_if_paused(emit)

            config = self.orchestrator.get_phase_config(phase)
            agents = self.orchestrator.get_phase_agents(phase)

            await emit({
                "type": "phase_change",
                "phase": phase,
                "phase_label": config["label"],
                "phase_num": config["phase_num"],
                "agent_names": [a.name for a in agents],
            })

            # Orchestrator opens the phase
            await asyncio.sleep(0.3)
            await emit({
                "type": "agent_speaking",
                "agent": "Orchestrator",
                "provider": "System",
                "avatar_color": "#6366f1",
                "avatar_emoji": "🎯",
                "message": f"Phase {config['phase_num']}: **{config['label']}** — assigning {', '.join(a.name for a in agents)}. Please begin your analysis.",
                "phase": phase,
            })

            # Agents contribute in turn
            artifact_content = f"# Phase {config['phase_num']}: {config['label']}\n\n"
            artifact_content += f"**Task:** {self.task_title}\n\n---\n\n"

            for agent in agents:
                if self._stopped:
                    break
                await self._wait_if_paused(emit)

                await emit({
                    "type": "agent_thinking",
                    "agent": agent.name,
                    "provider": agent.provider,
                    "avatar_color": agent.avatar_color,
                    "avatar_emoji": agent.avatar_emoji,
                    "phase": phase,
                })

                response = await agent.generate(phase, context)
                context[f"{phase}_{agent.name}"] = response

                await emit({
                    "type": "agent_speaking",
                    "agent": agent.name,
                    "provider": agent.provider,
                    "avatar_color": agent.avatar_color,
                    "avatar_emoji": agent.avatar_emoji,
                    "message": response,
                    "phase": phase,
                })

                artifact_content += f"## {agent.name} ({agent.role})\n\n{response}\n\n---\n\n"
                await asyncio.sleep(0.2)

            # Voting round
            all_selected = self.orchestrator.get_all_selected_agents()
            vote_agents = all_selected[:min(5, len(all_selected))]

            await emit({
                "type": "vote_start",
                "question": config["vote_question"],
                "options": config["vote_options"],
                "phase": phase,
            })

            vote_result = self.voting_engine.run_vote(
                agents=vote_agents,
                options=config["vote_options"],
                question=config["vote_question"],
            )

            for v in vote_result.vote_log:
                await emit({
                    "type": "vote_cast",
                    "agent": v.agent_name,
                    "choice": v.choice,
                    "weight": v.weight,
                    "reasoning": v.reasoning,
                    "phase": phase,
                })
                await asyncio.sleep(0.15)

            await emit({
                "type": "vote_result",
                "winner": vote_result.winner,
                "breakdown": vote_result.breakdown,
                "is_deadlock": vote_result.is_deadlock,
                "override_by": vote_result.override_by,
                "phase": phase,
            })

            # Save artifact
            artifact_content += f"---\n\n## 🗳 Phase Vote\n\n**Question:** {config['vote_question']}\n\n"
            artifact_content += f"**Decision:** {vote_result.winner}\n\n"
            if vote_result.is_deadlock:
                artifact_content += f"⚠️ Deadlock detected — overridden by {vote_result.override_by}\n\n"
            artifact_content += "| Agent | Vote | Weight |\n|-------|------|--------|\n"
            for v in vote_result.vote_log:
                artifact_content += f"| {v.agent_name} | {v.choice} | {v.weight} |\n"
            artifact_content += "\n"

            filepath = self.artifact_store.save(config["artifact_name"], artifact_content)

            await emit({
                "type": "artifact_created",
                "filename": config["artifact_name"],
                "phase": phase,
                "preview": artifact_content[:300] + "...",
            })

            # Orchestrator closes the phase
            await asyncio.sleep(0.3)
            await emit({
                "type": "agent_speaking",
                "agent": "Orchestrator",
                "provider": "System",
                "avatar_color": "#6366f1",
                "avatar_emoji": "🎯",
                "message": f"Phase {config['phase_num']} **{config['label']}** complete ✅. Decision: **{vote_result.winner}**. Advancing to next phase.",
                "phase": phase,
            })

            await asyncio.sleep(0.5)

        # Pipeline complete
        all_artifacts = self.artifact_store.list_artifacts()
        await emit({
            "type": "pipeline_complete",
            "task_id": self.task_id,
            "artifacts": all_artifacts,
            "message": f"🎉 All 8 phases complete for '{self.task_title}'. {len(all_artifacts)} artifacts generated.",
        })
