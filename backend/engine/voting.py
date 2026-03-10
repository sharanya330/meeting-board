"""Voting engine — weighted voting with deadlock detection."""
import random
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class Vote:
    agent_name: str
    choice: str
    weight: float
    reasoning: str


@dataclass
class VoteResult:
    winner: str
    total_weight: float
    breakdown: dict[str, float]
    is_deadlock: bool
    override_by: Optional[str] = None
    vote_log: list[Vote] = field(default_factory=list)


class VotingEngine:
    DEADLOCK_THRESHOLD = 0.15  # winner margin below this = deadlock

    def run_vote(
        self,
        agents: list,
        options: list[str],
        question: str,
        orchestrator_name: str = "Orchestrator",
    ) -> VoteResult:
        votes: list[Vote] = []
        vote_reasoning = {
            "Alpha": [
                "Most scalable long-term",
                "Proven in production",
                "Team has expertise",
            ],
            "Beta": [
                "Fastest to ship",
                "Lower initial complexity",
                "Good for MVP",
            ],
            "Gamma": [
                "Cost-effective",
                "Matches requirements",
                "Balanced trade-offs",
            ],
        }

        for agent in agents:
            choice = random.choice(options)
            reasoning_pool = vote_reasoning.get(
                choice, ["Best technical fit", "Aligns with project goals"]
            )
            votes.append(
                Vote(
                    agent_name=agent.name,
                    choice=choice,
                    weight=agent.weight,
                    reasoning=random.choice(reasoning_pool),
                )
            )

        # Tally weighted votes
        breakdown: dict[str, float] = {opt: 0.0 for opt in options}
        for v in votes:
            breakdown[v.choice] += v.weight

        total = sum(breakdown.values())
        winner = max(breakdown, key=lambda k: breakdown[k])
        winner_share = breakdown[winner] / total if total > 0 else 0
        second = sorted(breakdown.values(), reverse=True)[1] if len(breakdown) > 1 else 0
        margin = winner_share - (second / total if total > 0 else 0)

        is_deadlock = margin < self.DEADLOCK_THRESHOLD
        override_by = orchestrator_name if is_deadlock else None

        return VoteResult(
            winner=winner,
            total_weight=total,
            breakdown=breakdown,
            is_deadlock=is_deadlock,
            override_by=override_by,
            vote_log=votes,
        )
