"""FastAPI main entry point."""
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from routes.tasks import router as tasks_router
from routes.artifacts import router as artifacts_router
from ws.boardroom import boardroom_ws
from agents.mock_agents import get_all_agents

app = FastAPI(
    title="AI Meeting Board API",
    description="Multi-agent collaboration platform — mock mode (zero cost)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tasks_router)
app.include_router(artifacts_router)


@app.websocket("/ws/{task_id}")
async def websocket_endpoint(task_id: str, websocket: WebSocket):
    await boardroom_ws(task_id, websocket)


@app.get("/")
async def root():
    return {"status": "online", "version": "1.0.0", "mode": "mock (zero cost)"}


@app.get("/agents")
async def list_agents():
    return [a.to_dict() for a in get_all_agents()]
