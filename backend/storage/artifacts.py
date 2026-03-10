"""Artifact storage — saves phase outputs to the local filesystem."""
import os
import zipfile
import io
from pathlib import Path

BASE_DIR = Path(__file__).parent.parent / "artifacts"


class ArtifactStore:
    def __init__(self, task_id: str):
        self.task_dir = BASE_DIR / task_id
        self.task_dir.mkdir(parents=True, exist_ok=True)

    def save(self, filename: str, content: str) -> str:
        filepath = self.task_dir / filename
        filepath.write_text(content, encoding="utf-8")
        return str(filepath)

    def read(self, filename: str) -> str:
        filepath = self.task_dir / filename
        if not filepath.exists():
            raise FileNotFoundError(f"{filename} not found")
        return filepath.read_text(encoding="utf-8")

    def list_artifacts(self) -> list[dict]:
        artifacts = []
        for f in sorted(self.task_dir.iterdir()):
            if f.is_file():
                artifacts.append({
                    "filename": f.name,
                    "size": f.stat().st_size,
                    "path": str(f),
                })
        return artifacts

    def create_zip(self) -> bytes:
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
            for f in self.task_dir.iterdir():
                if f.is_file():
                    zf.write(f, f.name)
        buf.seek(0)
        return buf.read()
