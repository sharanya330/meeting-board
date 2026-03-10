"""Task REST routes."""
import uuid
import asyncio
from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel
from typing import Optional
from engine.pipeline import PipelineRunner
from ws.boardroom import register_runner

router = APIRouter(prefix="/tasks", tags=["tasks"])

_tasks: dict[str, dict] = {}


class CreateTaskRequest(BaseModel):
    title: str
    description: Optional[str] = ""
    type: Optional[str] = "text"
    selected_agents: Optional[list[str]] = None


@router.post("")
async def create_task(body: CreateTaskRequest):
    task_id = str(uuid.uuid4())[:8]
    runner = PipelineRunner(
        task_id=task_id,
        task_title=body.title,
        selected_agents=body.selected_agents,
    )
    register_runner(task_id, runner)
    _tasks[task_id] = {
        "id": task_id,
        "title": body.title,
        "description": body.description,
        "type": body.type,
        "status": "ready",
        "selected_agents": body.selected_agents,
    }
    return {"task_id": task_id, "status": "ready", "ws_url": f"/ws/{task_id}"}


@router.get("")
async def list_tasks():
    return list(_tasks.values())


@router.get("/{task_id}")
async def get_task(task_id: str):
    task = _tasks.get(task_id)
    if not task:
        return {"error": "Not found"}, 404
    return task
