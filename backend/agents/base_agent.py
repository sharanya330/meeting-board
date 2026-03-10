from abc import ABC, abstractmethod
import asyncio
import random


class BaseAgent(ABC):
    def __init__(self):
        self.name: str = ""
        self.provider: str = ""
        self.role: str = ""
        self.specialization: str = ""
        self.avatar_color: str = "#6366f1"
        self.avatar_emoji: str = "🤖"
        self.weight: float = 1.0  # voting weight

    async def generate(self, phase: str, context: dict) -> str:
        """Simulate response generation with a realistic delay."""
        delay = random.uniform(0.8, 2.5)
        await asyncio.sleep(delay)
        return await self._respond(phase, context)

    @abstractmethod
    async def _respond(self, phase: str, context: dict) -> str:
        pass

    def to_dict(self):
        return {
            "name": self.name,
            "provider": self.provider,
            "role": self.role,
            "specialization": self.specialization,
            "avatar_color": self.avatar_color,
            "avatar_emoji": self.avatar_emoji,
            "weight": self.weight,
        }
