"""Artifact REST routes."""
from fastapi import APIRouter
from fastapi.responses import Response, FileResponse
from storage.artifacts import ArtifactStore

router = APIRouter(prefix="/artifacts", tags=["artifacts"])


@router.get("/{task_id}")
async def list_artifacts(task_id: str):
    store = ArtifactStore(task_id)
    return store.list_artifacts()


@router.get("/{task_id}/{filename}")
async def get_artifact(task_id: str, filename: str):
    store = ArtifactStore(task_id)
    try:
        content = store.read(filename)
        return Response(content=content, media_type="text/plain")
    except FileNotFoundError:
        return {"error": "Not found"}, 404


@router.post("/{task_id}/export/zip")
async def export_zip(task_id: str):
    store = ArtifactStore(task_id)
    zip_bytes = store.create_zip()
    return Response(
        content=zip_bytes,
        media_type="application/zip",
        headers={"Content-Disposition": f"attachment; filename=task_{task_id}_artifacts.zip"},
    )
