"""WebSocket boardroom handler — streams pipeline events to connected clients."""
import asyncio
import json
from fastapi import WebSocket, WebSocketDisconnect
from engine.pipeline import PipelineRunner

# Active pipelines keyed by task_id
_runners: dict[str, PipelineRunner] = {}
_connections: dict[str, list[WebSocket]] = {}


def register_runner(task_id: str, runner: PipelineRunner):
    _runners[task_id] = runner


def get_runner(task_id: str) -> PipelineRunner | None:
    return _runners.get(task_id)


async def boardroom_ws(task_id: str, websocket: WebSocket):
    await websocket.accept()
    _connections.setdefault(task_id, []).append(websocket)

    runner = _runners.get(task_id)
    if not runner:
        await websocket.send_text(json.dumps({"type": "error", "message": "Task not found"}))
        await websocket.close()
        return

    async def emit(event: dict):
        dead = []
        for ws in _connections.get(task_id, []):
            try:
                await ws.send_text(json.dumps(event))
            except Exception:
                dead.append(ws)
        for ws in dead:
            _connections[task_id].remove(ws)

    try:
        # Run pipeline in background task
        pipeline_task = asyncio.create_task(runner.run(emit))

        async for raw in websocket.iter_text():
            try:
                msg = json.loads(raw)
                action = msg.get("action")
                if action == "pause":
                    runner.pause()
                    await emit({"type": "pipeline_paused"})
                elif action == "resume":
                    runner.resume()
                    await emit({"type": "pipeline_resumed"})
                elif action == "stop":
                    runner.stop()
                    pipeline_task.cancel()
                    break
            except Exception:
                pass
    except WebSocketDisconnect:
        pass
    finally:
        if task_id in _connections:
            try:
                _connections[task_id].remove(websocket)
            except ValueError:
                pass
