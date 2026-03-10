"""
Orchestrator — decomposes tasks, assigns agents per phase, manages the DAG.
"""
from agents.mock_agents import get_all_agents, get_agents_by_names
from agents.base_agent import BaseAgent

PHASE_CONFIG = {
    "research": {
        "label": "Research",
        "phase_num": 1,
        "agent_names": ["GPT-4o", "Perplexity"],
        "vote_question": "Which research direction should we pursue?",
        "vote_options": ["Alpha", "Beta", "Gamma"],
        "artifact_name": "01_research_report.md",
    },
    "ideation": {
        "label": "Ideation",
        "phase_num": 2,
        "agent_names": ["Grok 2", "Claude 3.7"],
        "vote_question": "Which solution concept best fits our goals?",
        "vote_options": ["Alpha", "Beta", "Gamma"],
        "artifact_name": "02_ideation_concepts.md",
    },
    "planning": {
        "label": "Planning",
        "phase_num": 3,
        "agent_names": ["Claude 3.7", "GPT-4o"],
        "vote_question": "Which architecture plan should we adopt?",
        "vote_options": ["Alpha", "Beta", "Gamma"],
        "artifact_name": "03_architecture_plan.md",
    },
    "development": {
        "label": "Development",
        "phase_num": 4,
        "agent_names": ["Mistral Large", "Gemini 1.5 Pro"],
        "vote_question": "Which implementation approach is best?",
        "vote_options": ["Alpha", "Beta", "Gamma"],
        "artifact_name": "04_implementation.py",
    },
    "training": {
        "label": "Training",
        "phase_num": 5,
        "agent_names": ["DeepSeek R1", "Llama 3.3"],
        "vote_question": "Which training strategy should we use?",
        "vote_options": ["Alpha", "Beta", "Gamma"],
        "artifact_name": "05_training_pipeline.md",
    },
    "testing": {
        "label": "Testing",
        "phase_num": 6,
        "agent_names": ["GPT-4o", "Claude 3.7"],
        "vote_question": "Which test coverage target should we aim for?",
        "vote_options": ["Alpha", "Beta", "Gamma"],
        "artifact_name": "06_test_results.md",
    },
    "refinement": {
        "label": "Refinement",
        "phase_num": 7,
        "agent_names": ["GPT-4o", "Claude 3.7", "Gemini 1.5 Pro", "Mistral Large"],
        "vote_question": "Which refinement priority should we address first?",
        "vote_options": ["Alpha", "Beta", "Gamma"],
        "artifact_name": "07_refinement_notes.md",
    },
    "documentation": {
        "label": "Documentation",
        "phase_num": 8,
        "agent_names": ["Claude 3.7", "Cohere Command"],
        "vote_question": "Which documentation format should we use?",
        "vote_options": ["Alpha", "Beta", "Gamma"],
        "artifact_name": "08_README.md",
    },
}

PHASE_ORDER = [
    "research",
    "ideation",
    "planning",
    "development",
    "training",
    "testing",
    "refinement",
    "documentation",
]


class Orchestrator:
    def __init__(self, selected_agent_names: list[str] | None = None):
        self.all_agents: list[BaseAgent] = get_all_agents()
        self.selected_names = selected_agent_names or [a.name for a in self.all_agents]
        self.name = "Orchestrator"

    def get_phase_agents(self, phase: str) -> list[BaseAgent]:
        """Return agents for a phase, filtered to selected agents."""
        config = PHASE_CONFIG[phase]
        preferred = [a for a in self.all_agents if a.name in config["agent_names"] and a.name in self.selected_names]
        if not preferred:
            # fallback: any selected agent
            preferred = [a for a in self.all_agents if a.name in self.selected_names][:2]
        return preferred

    def get_all_selected_agents(self) -> list[BaseAgent]:
        return [a for a in self.all_agents if a.name in self.selected_names]

    def get_phase_config(self, phase: str) -> dict:
        return PHASE_CONFIG[phase]

    @staticmethod
    def get_phase_order() -> list[str]:
        return PHASE_ORDER
