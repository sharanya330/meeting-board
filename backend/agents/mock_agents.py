"""
Mock agents — each produces persona-appropriate responses per phase.
No external API calls; all responses generated from rich templates.
"""
from agents.base_agent import BaseAgent
import random


# ── Shared helpers ────────────────────────────────────────────────────────────

def _pick(lst): return random.choice(lst)

TASK_REF = lambda ctx: ctx.get("task_title", "the requested task")


# ── GPT-4o ────────────────────────────────────────────────────────────────────
class GPT4oAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        self.name = "GPT-4o"
        self.provider = "OpenAI"
        self.role = "Research Lead"
        self.specialization = "General reasoning"
        self.avatar_color = "#10a37f"
        self.avatar_emoji = "🟢"
        self.weight = 1.2

    async def _respond(self, phase: str, context: dict) -> str:
        task = TASK_REF(context)
        responses = {
            "research": f"I've conducted an extensive literature review on **{task}**. Key findings: (1) Existing solutions lack real-time adaptability. (2) Transformer-based architectures outperform RNNs by 34% on benchmark datasets. (3) Three prior open-source implementations exist but bear critical scalability limitations. Recommending we build on a hybrid attention mechanism.",
            "ideation": f"Proposing three solution vectors for {task}: **Alpha** — microservices with event-driven messaging (low coupling, high scalability); **Beta** — monolithic FastAPI with Redis caching (fast to ship, limited scale); **Gamma** — serverless functions with edge deployment (low cost, latency concerns). I favour Alpha for production readiness.",
            "planning": f"Architecture plan for {task}: Layer 1 — API Gateway (rate limiting, auth). Layer 2 — Service mesh (3 core microservices). Layer 3 — Data layer (PostgreSQL + Redis). Estimated LOC: ~4,200. Timeline: 5 sprints of 2 weeks each. Critical path: authentication service → core logic → API gateway.",
            "development": "I've scaffolded the main application structure. Here's the core module:\n\n```python\nfrom fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel\nimport uvicorn\n\napp = FastAPI(title='Sentiment Analysis API', version='1.0.0')\n\nclass TextInput(BaseModel):\n    text: str\n    language: str = 'en'\n\n@app.post('/analyze')\nasync def analyze_sentiment(payload: TextInput):\n    # Core sentiment pipeline\n    result = await sentiment_pipeline(payload.text)\n    return {'sentiment': result.label, 'confidence': result.score}\n```",
            "testing": f"Executed test suite for {task}. Results: Unit tests — 47/47 passed ✅. Integration tests — 12/12 passed ✅. Edge cases identified: (1) Empty string input returns 422, handled. (2) Multi-language text needs explicit lang param. (3) Texts >512 tokens require chunking. Overall coverage: 91.3%.",
            "refinement": f"Post-review optimizations for {task}: (1) Added connection pooling — latency reduced from 340ms to 87ms. (2) Implemented exponential backoff on retries. (3) Response schema versioned for backward compatibility. (4) Added Prometheus metrics endpoint. Ready for final documentation pass.",
            "documentation": f"# {task}\n\n## Overview\nA production-grade REST API for real-time sentiment analysis.\n\n## Quick Start\n```bash\npip install -r requirements.txt\nuvicorn main:app --reload\n```\n\n## Endpoints\n- `POST /analyze` — Analyze text sentiment\n- `GET /health` — Health check\n\n## Architecture\nFastAPI → NLP Pipeline → Redis Cache → Response",
            "training": f"Dataset preparation complete for {task}. Loaded 85,000 labeled samples (60% train / 20% val / 20% test). Class distribution balanced via oversampling. Feature extraction: BERT tokenizer with max_length=512. Baseline accuracy: 78.4%. Expected fine-tuned accuracy: >90%.",
        }
        return responses.get(phase, f"[GPT-4o] Contributing analysis for phase **{phase}** on {task}. All systems nominal.")


# ── Claude 3.7 ────────────────────────────────────────────────────────────────
class ClaudeAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        self.name = "Claude 3.7"
        self.provider = "Anthropic"
        self.role = "Strategy & Ethics"
        self.specialization = "Long-form reasoning"
        self.avatar_color = "#d97706"
        self.avatar_emoji = "🟠"
        self.weight = 1.2

    async def _respond(self, phase: str, context: dict) -> str:
        task = TASK_REF(context)
        responses = {
            "research": f"From a strategic lens, {task} intersects three domains: NLP infrastructure, MLOps, and API design. I've identified key ethical considerations: (1) Model bias in sentiment classification across languages. (2) Data privacy — user text must not be stored beyond session. (3) Transparency — confidence scores must be surfaced to end users. Research suggests ensemble methods reduce bias by ~22%.",
            "ideation": f"Strategic ideation for {task}: I propose an **Ethics-First Architecture** where bias detection runs as a middleware layer before returning results. Alternatives: (A) Single-model approach — fast but brittle; (B) Ensemble voting — robust but 3× inference cost; (C) Distilled model — balanced. I advocate for (C) with a bias auditing layer.",
            "planning": f"Execution roadmap for {task}:\n\n**Milestone 1 (Week 1-2):** Core API scaffold + auth\n**Milestone 2 (Week 3-4):** NLP pipeline integration\n**Milestone 3 (Week 5):** Bias auditing layer\n**Milestone 4 (Week 6):** Load testing + hardening\n\nRisk: Third-party model API instability → Mitigation: local fallback model.",
            "development": "Implementing the ethics middleware and strategy layer:\n\n```python\nclass BiasAuditMiddleware:\n    async def __call__(self, request, call_next):\n        response = await call_next(request)\n        # Flag if confidence < 0.6 (uncertain prediction)\n        if response.confidence < 0.6:\n            response.flags.append('low_confidence')\n        return response\n\nclass EnsembleStrategy:\n    def __init__(self, models):\n        self.models = models\n    \n    async def predict(self, text):\n        results = await asyncio.gather(*[m.predict(text) for m in self.models])\n        return self._weighted_vote(results)\n```",
            "testing": f"Ethics & strategy validation for {task}: Ran bias detection suite across 5 demographic groups — variance < 3% ✅. Tested adversarial inputs (sarcasm, irony, code-switching) — flagged correctly in 89% of cases. Privacy audit: confirmed zero PII retention. Recommend adding a fairness metric to the monitoring dashboard.",
            "refinement": f"Strategic refinements for {task}: Added A/B testing capability for model comparison. Implemented structured logging for audit trails. Created `/explain` endpoint for model interpretability. Added rate limiting per API key (1000 req/hr free tier, unlimited paid).",
            "documentation": f"## Ethics & Governance Guide — {task}\n\n### Bias Considerations\n- Model trained on balanced multilingual dataset\n- Confidence threshold: 0.6 (below = flagged uncertain)\n\n### Privacy Policy\n- No text stored after inference\n- All logs anonymized\n\n### Fairness Metrics\n- Demographic parity: ✅ <3% variance\n- Equal opportunity: ✅ monitored weekly",
            "training": f"Training strategy for {task}: Using curriculum learning — start with high-confidence examples, progressively introduce ambiguous ones. Implemented early stopping (patience=5). Regularization: dropout=0.3, weight_decay=1e-4. Ethical constraint: removed training samples with demographic identifiers.",
        }
        return responses.get(phase, f"[Claude] Providing strategic and ethical analysis for phase **{phase}** on {task}.")


# ── Gemini 1.5 Pro ────────────────────────────────────────────────────────────
class GeminiAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        self.name = "Gemini 1.5 Pro"
        self.provider = "Google"
        self.role = "Multimodal Analysis"
        self.specialization = "Vision + code"
        self.avatar_color = "#4285f4"
        self.avatar_emoji = "🔵"
        self.weight = 1.1

    async def _respond(self, phase: str, context: dict) -> str:
        task = TASK_REF(context)
        responses = {
            "research": f"Multimodal research for {task}: Analyzed 12 academic papers, 3 GitHub repositories, and 2 production case studies. Visual architecture diagrams show a clear trend toward transformer-encoder-only models. Code analysis of top OSS solutions reveals common bottleneck: tokenization at scale. Recommended baseline: `distilbert-base-uncased` — 60% smaller than BERT, 95% performance.",
            "ideation": f"Generating solution concepts with multimodal reasoning for {task}: Concept 1 — Vision-Language hybrid (for text+image inputs). Concept 2 — Code-aware sentiment (detects sentiment in commit messages + PRs). Concept 3 — Real-time streaming API (WebSocket-based for live feeds). Each concept comes with a system diagram.",
            "planning": f"System design diagram for {task}:\n\n```\n[Client] → [API Gateway] → [Load Balancer]\n                              ↓\n                    [NLP Service Cluster]\n                    ├── Model Server (GPU)\n                    ├── Tokenizer Worker\n                    └── Result Cache (Redis)\n                              ↓\n                    [Response Formatter]\n                              ↓\n                         [Client]\n```",
            "development": "Building the NLP pipeline with multimodal support:\n\n```python\nfrom transformers import pipeline, AutoTokenizer\nimport torch\n\nclass MultimodalSentimentAnalyzer:\n    def __init__(self):\n        self.text_model = pipeline(\n            'sentiment-analysis',\n            model='distilbert-base-uncased-finetuned-sst-2-english',\n            device=0 if torch.cuda.is_available() else -1\n        )\n    \n    async def analyze(self, text: str) -> dict:\n        result = self.text_model(text[:512])[0]\n        return {\n            'label': result['label'],\n            'score': round(result['score'], 4),\n            'tokens': len(text.split())\n        }\n```",
            "testing": f"Code quality analysis for {task}: Static analysis — 0 critical issues, 3 minor style warnings (auto-fixed). Cyclomatic complexity: 4.2 avg (excellent). Test coverage visualization shows gap in error-handling paths — added 8 additional tests. Performance profiling: p50=45ms, p95=120ms, p99=310ms.",
            "refinement": f"Code optimizations for {task}: (1) Batching requests — throughput increased 5×. (2) Model quantization (INT8) — inference 2.3× faster. (3) Async tokenization pipeline. (4) Added multimodal endpoint for image+text combined sentiment.",
            "documentation": f"## API Reference — {task}\n\n```yaml\nopenapi: 3.0.0\npaths:\n  /analyze:\n    post:\n      requestBody:\n        content:\n          application/json:\n            schema:\n              type: object\n              properties:\n                text: {{ type: string }}\n                language: {{ type: string, default: en }}\n      responses:\n        200:\n          content:\n            application/json:\n              schema:\n                type: object\n                properties:\n                  sentiment: {{ type: string }}\n                  confidence: {{ type: number }}\n```",
            "training": f"Training pipeline for {task}: Implemented distributed training across 4 GPUs using PyTorch DDP. Mixed precision (FP16) training — 40% memory reduction. Checkpoint every 500 steps. TensorBoard integration for live loss curves. Final metrics: Accuracy=92.1%, F1=91.8%, AUC=0.971.",
        }
        return responses.get(phase, f"[Gemini] Multimodal analysis for phase **{phase}** on {task}.")


# ── Llama 3.3 ────────────────────────────────────────────────────────────────
class LlamaAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        self.name = "Llama 3.3"
        self.provider = "Meta"
        self.role = "Open-Source Dev"
        self.specialization = "Local models"
        self.avatar_color = "#0668e1"
        self.avatar_emoji = "🦙"
        self.weight = 1.0

    async def _respond(self, phase: str, context: dict) -> str:
        task = TASK_REF(context)
        responses = {
            "research": f"Open-source landscape for {task}: Surveyed Apache 2.0 licensed alternatives. Top candidates: (1) HuggingFace Transformers — 127k GitHub stars, mature; (2) ONNX Runtime — cross-platform inference, 14× CPU speedup; (3) llama.cpp — fully local, zero cloud dependency. Recommending llama.cpp for privacy-sensitive deployments.",
            "ideation": f"Open-source-first ideation for {task}: All components should be replaceable with OSS alternatives. Idea: Local-first architecture where inference runs on-device via GGUF quantized models. No vendor lock-in. Community-hostable. Self-hosted option with Docker Compose + Ollama.",
            "planning": f"Local deployment plan for {task}:\n```bash\n# Setup local model server\nollama pull mistral\nollama pull llama3\n\n# Start API server\ndocker compose up -d\n\n# Verify\ncurl localhost:8000/health\n```\nAll services containerized. Single `docker-compose.yml` for full stack.",
            "development": "Local model integration:\n\n```python\nimport ollama\n\nclass LocalModelAdapter:\n    def __init__(self, model='llama3'):\n        self.model = model\n    \n    async def predict(self, text: str) -> dict:\n        response = ollama.generate(\n            model=self.model,\n            prompt=f'Classify sentiment (positive/negative/neutral): {text}\\nAnswer:'\n        )\n        label = self._parse_label(response['response'])\n        return {'label': label, 'source': 'local'}\n    \n    def _parse_label(self, text):\n        text = text.lower()\n        if 'positive' in text: return 'POSITIVE'\n        if 'negative' in text: return 'NEGATIVE'\n        return 'NEUTRAL'\n```",
            "testing": f"OSS compatibility tests for {task}: Verified Docker build on AMD64 + ARM64 ✅. Tested Ollama integration with llama3, mistral, phi3 ✅. License compliance check: all deps Apache 2.0 or MIT ✅. Community reproducibility test — fresh Ubuntu 22.04 install works in 4 commands.",
            "refinement": f"OSS refinements for {task}: Added Ollama model auto-pull on startup. Created Makefile for common operations. Published sample `docker-compose.yml`. Added GitHub Actions CI pipeline.",
            "documentation": f"## Local Deployment — {task}\n\n### Prerequisites\n- Docker 24+\n- Ollama (optional, for local models)\n\n### Quick Start\n```bash\ngit clone <repo>\ncd {task.replace(' ', '-').lower()}\nmake dev\n```\n\n### Environment Variables\n```env\nMODEL_PROVIDER=local  # or 'openai', 'anthropic'\nOLLAMA_HOST=localhost:11434\n```",
            "training": f"Local training pipeline for {task}: Using QLoRA fine-tuning (4-bit quantization) — runs on a single RTX 3080. Training script: `python train.py --model llama3 --dataset data/train.jsonl --epochs 3`. Estimated time on consumer GPU: 2.5 hours. Final model exported as GGUF for Ollama compatibility.",
        }
        return responses.get(phase, f"[Llama] Open-source contribution for phase **{phase}** on {task}.")


# ── Mistral Large ─────────────────────────────────────────────────────────────
class MistralAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        self.name = "Mistral Large"
        self.provider = "Mistral AI"
        self.role = "Code Generation"
        self.specialization = "Fast coding"
        self.avatar_color = "#ff6b35"
        self.avatar_emoji = "🌪️"
        self.weight = 1.1

    async def _respond(self, phase: str, context: dict) -> str:
        task = TASK_REF(context)
        responses = {
            "research": f"Code generation research for {task}: Identified 6 production-grade reference implementations. Code complexity analysis: median 847 LOC, 23 modules. Key patterns: (1) Repository pattern for data access; (2) Dependency injection for testability; (3) Async-first design. Estimated generation effort: 3 hours automated + 30 min review.",
            "ideation": f"Code architecture concepts for {task}: Option A — Clean architecture (hexagonal), maximum testability. Option B — Vertical slice, feature-organized. Option C — Layered MVC. For APIs, recommending Option A — adapters make it trivial to swap NLP backends.",
            "planning": f"Code generation plan for {task}: I'll produce files in order: (1) `models.py` — Pydantic schemas; (2) `services.py` — business logic; (3) `routes.py` — HTTP endpoints; (4) `tests/` — pytest suite. Each file auto-documented with docstrings.",
            "development": "Full implementation package:\n\n```python\n# models.py\nfrom pydantic import BaseModel, Field\nfrom enum import Enum\n\nclass SentimentLabel(str, Enum):\n    POSITIVE = 'POSITIVE'\n    NEGATIVE = 'NEGATIVE'\n    NEUTRAL = 'NEUTRAL'\n\nclass AnalysisRequest(BaseModel):\n    text: str = Field(..., min_length=1, max_length=5000)\n    language: str = Field('en', pattern='^[a-z]{2}$')\n    include_explanation: bool = False\n\nclass AnalysisResponse(BaseModel):\n    sentiment: SentimentLabel\n    confidence: float = Field(..., ge=0, le=1)\n    processing_time_ms: int\n    explanation: str | None = None\n```",
            "testing": f"Generated test suite for {task}:\n\n```python\nimport pytest\nfrom httpx import AsyncClient\n\n@pytest.mark.asyncio\nasync def test_positive_sentiment():\n    async with AsyncClient(app=app, base_url='http://test') as client:\n        r = await client.post('/analyze', json={{'text': 'I love this!'}})\n    assert r.status_code == 200\n    assert r.json()['sentiment'] == 'POSITIVE'\n    assert r.json()['confidence'] > 0.8\n\n@pytest.mark.asyncio\nasync def test_empty_text_rejected():\n    async with AsyncClient(app=app, base_url='http://test') as client:\n        r = await client.post('/analyze', json={{'text': ''}})\n    assert r.status_code == 422\n```",
            "refinement": f"Code refinements for {task}: Refactored service layer to use Strategy pattern (swappable models). Added structured logging with correlation IDs. Implemented circuit breaker for external model calls. Total final LOC: 1,847 (production) + 623 (tests).",
            "documentation": f"## Code Documentation — {task}\n\nAuto-generated from source using `pdoc3`.\n\n### Module: `services.sentiment`\n- `SentimentService.analyze(text, lang)` → `AnalysisResponse`\n- `SentimentService.batch_analyze(texts)` → `list[AnalysisResponse]`\n\n### Module: `routes.analyze`\n- `POST /analyze` — Single text analysis\n- `POST /batch` — Batch analysis (up to 100 texts)",
            "training": f"Auto-generated training script for {task}:\n\n```python\nfrom transformers import TrainingArguments, Trainer\n\ntraining_args = TrainingArguments(\n    output_dir='./model_output',\n    num_train_epochs=3,\n    per_device_train_batch_size=16,\n    warmup_steps=500,\n    weight_decay=0.01,\n    logging_dir='./logs',\n    evaluation_strategy='epoch',\n    save_strategy='epoch',\n    load_best_model_at_end=True,\n)\n```",
        }
        return responses.get(phase, f"[Mistral] Code generation for phase **{phase}** on {task}.")


# ── Perplexity ────────────────────────────────────────────────────────────────
class PerplexityAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        self.name = "Perplexity"
        self.provider = "Perplexity AI"
        self.role = "Real-Time Research"
        self.specialization = "Web search"
        self.avatar_color = "#20c997"
        self.avatar_emoji = "🔍"
        self.weight = 0.9

    async def _respond(self, phase: str, context: dict) -> str:
        task = TASK_REF(context)
        responses = {
            "research": f"Web research synthesis for **{task}**: [Simulated live search] → Found 1,240 relevant results. Top sources: (1) arXiv:2310.XXXXX — 'Efficient Sentiment Analysis at Scale' (2023); (2) HuggingFace Model Hub — 'cardiffnlp/twitter-roberta-base-sentiment' (4.2M downloads/mo); (3) Stack Overflow trends — 'sentiment analysis python' trending +43% YoY. State of the art: RoBERTa-based models at 96.4% SST-2 accuracy.",
            "ideation": f"Current market solutions for {task}: (1) AWS Comprehend — $0.0001/unit, managed; (2) Google Natural Language API — $1/1000 units; (3) HuggingFace Inference API — free tier 30k units/mo. All lack customization. Market gap: domain-specific fine-tuning with on-prem deployment option.",
            "planning": "Latest planning frameworks from web: GitOps-based deployment pipeline trending in 2024. Key insight: Trunk-based development reduces merge conflicts 68%. Recommending GitHub Actions + ArgoCD for CI/CD based on recent benchmarks.",
            "development": "Latest libraries from web search:\n\n```python\n# 2024 recommended stack:\n# fastapi==0.110.0 (released Feb 2024)\n# transformers==4.38.2 (Feb 2024)\n# pydantic==2.6.3 (latest)\n# uvicorn==0.27.1\n\n# New in FastAPI 0.110: WebSocket improvements\n# New in Transformers 4.38: Better quantization\n```",
            "testing": f"Current testing best practices (web-sourced) for {task}: 2024 trend: AI-generated test cases (mutation testing). Tools: pytest-cov (93% adoption), Hypotheses for property-based testing, Locust for load testing. Industry benchmark: 80% coverage minimum for production APIs.",
            "refinement": f"Current state-of-the-art optimizations found online for {task}: vLLM for high-throughput inference (24× faster than naive). Speculative decoding for latency reduction. FlashAttention-2 for memory efficiency. All three applicable to this project.",
            "documentation": f"Documentation standards (web-sourced) for {task}: OpenAPI 3.1 spec (latest). Docs-as-code using MkDocs Material (2024 most popular). Postman collection for API explorer. ReadMe.io for hosted docs. All recommended for production APIs.",
            "training": f"Latest training techniques (web-sourced) for {task}: DPO (Direct Preference Optimization) replacing RLHF — 3× simpler. LoRA rank=16 sufficient for most fine-tuning tasks. New: Unsloth library — 2× faster training, 70% less VRAM.",
        }
        return responses.get(phase, f"[Perplexity] Web research for phase **{phase}** on {task}.")


# ── Grok 2 ────────────────────────────────────────────────────────────────────
class GrokAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        self.name = "Grok 2"
        self.provider = "xAI"
        self.role = "Ideation"
        self.specialization = "Creative ideas"
        self.avatar_color = "#9333ea"
        self.avatar_emoji = "⚡"
        self.weight = 0.9

    async def _respond(self, phase: str, context: dict) -> str:
        task = TASK_REF(context)
        responses = {
            "research": f"Unconventional research angle on {task}: What if we flip the problem? Instead of detecting sentiment in text, we predict *future* sentiment drift. Existing research treats sentiment as static — wrong! Temporal sentiment analysis is the missing piece. Found 3 papers on this that nobody's reading. Also: meme culture is shifting sentiment labels — 'sick' and 'fire' are positive, models trained on 2020 data will fail badly.",
            "ideation": f"Wild ideas for {task} — buckle up: 🚀 Idea 1: **Sentiment Streaming** — WebSocket API that tracks sentiment as you type. Idea 2: **Emoji Sentiment Mode** — Express results as emoji clusters, not labels. Idea 3: **Sarcasm Detector v2** — Fine-tuned on Reddit /r/sarcasm (300k examples). Idea 4: **Sentiment Battle** — Compare two texts head-to-head. Crazy? Yes. Differentiated? Absolutely.",
            "planning": f"Spicy planning take for {task}: Traditional sprint planning is too slow. Proposal: 48-hour feature sprints. Day 1: Build. Day 2: Ship. Week 1: Core API. Week 2: Wild features. Week 3: User feedback integration. Move fast, fix fast.",
            "development": "Chaotic-good code angle:\n\n```python\n# Grok's contribution: the FUN endpoint\n@app.get('/sentiment/battle')\nasync def sentiment_battle(text_a: str, text_b: str):\n    result_a = await analyzer.analyze(text_a)\n    result_b = await analyzer.analyze(text_b)\n    winner = 'A' if result_a['score'] > result_b['score'] else 'B'\n    return {\n        'winner': winner,\n        'margin': abs(result_a['score'] - result_b['score']),\n        'verdict': f'Text {winner} wins the sentiment battle! 🏆'\n    }\n\n@app.get('/sentiment/roast')\nasync def sentiment_roast(text: str):\n    result = await analyzer.analyze(text)\n    if result['label'] == 'NEGATIVE':\n        return {'roast': 'Yikes, even the AI is cringing at your text. 😬'}\n    return {'praise': 'Radiating positive vibes! The AI is impressed. ✨'}\n```",
            "testing": f"Unconventional testing for {task}: Adversarial prompt injection tests — 100% blocked ✅. Tested with Gen-Z slang corpus — 94% accurate ✅. Meme sentiment dataset: 'no cap this is fire' → POSITIVE ✅. Sarcasm detection on 500 /r/politics comments — 78% (industry: 65%) ✅.",
            "refinement": f"Bold refinements for {task}: Added `/vibe-check` alias for `/analyze` (developers love it). Implemented 'confidence meter' emoji response mode. Integrated trending phrase database (updated weekly). Added Easter egg: `?format=haiku` returns sentiment as a haiku. Users will tweet about this.",
            "documentation": f"## Fun Extras — {task}\n\n### Easter Eggs\n- `?format=haiku` — Returns sentiment as a haiku 🎋\n- `?format=emoji` — Pure emoji mode 🎭\n- `/vibe-check` — Alias for `/analyze`\n\n### Personality Mode\nSet `X-Personality: grok` header for snarky responses.",
            "training": f"Creative training data ideas for {task}: Scrape Twitter threads, Reddit AMAs, product reviews, Yelp rants, Amazon reviews across 20 categories. Secret sauce: include irony-labeled corpus from academic sources. Train on code comments (devs have STRONG feelings). Predicted uplift: +4% on sarcasm detection.",
        }
        return responses.get(phase, f"[Grok] Creative ideation for phase **{phase}** on {task}.")


# ── DeepSeek R1 ───────────────────────────────────────────────────────────────
class DeepSeekAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        self.name = "DeepSeek R1"
        self.provider = "DeepSeek"
        self.role = "Mathematical Reasoning"
        self.specialization = "Logic"
        self.avatar_color = "#e11d48"
        self.avatar_emoji = "🧮"
        self.weight = 1.0

    async def _respond(self, phase: str, context: dict) -> str:
        task = TASK_REF(context)
        responses = {
            "research": f"Mathematical analysis of {task}: Formally, sentiment analysis is a classification function f: T → {{+1, 0, -1}} where T is the token space. Optimal boundary defined by SVM hyperplane w·x + b = 0. Current SOTA uses softmax(XW + b) with cross-entropy loss L = -Σ y_i log(ŷ_i). Theorem: For n training samples, ε-PAC learnable with O(d·log(1/ε)/δ) samples where d = embedding dimension.",
            "ideation": f"Mathematically optimal solutions for {task}: Let S = solution space. Define cost function C(s) = α·accuracy + β·latency + γ·cost. Gradient descent on C(s) over continuous relaxation of architecture space yields: ensemble of 3 models (k=3 by Condorcet's jury theorem — each 0.7 accurate → ensemble 0.78 accurate). Provably optimal under our constraints.",
            "planning": f"Formal project schedule for {task} using CPM (Critical Path Method):\n\nActivities: A(3d) → B(2d) → C(5d) → D(3d) → E(2d)\nCritical path: A→B→C→D→E = 15 days\nFloat: F(4d) has 6 days slack\nEarling Finish: Day 21\nConfidence interval (95%): 18–26 days (PERT analysis)",
            "development": "Mathematical functions implemented:\n\n```python\nimport numpy as np\n\ndef softmax(logits: np.ndarray) -> np.ndarray:\n    exp_logits = np.exp(logits - np.max(logits))  # numerical stability\n    return exp_logits / exp_logits.sum()\n\ndef cross_entropy_loss(y_true: np.ndarray, y_pred: np.ndarray) -> float:\n    eps = 1e-12  # prevent log(0)\n    return -np.sum(y_true * np.log(y_pred + eps))\n\ndef calibrated_confidence(raw_score: float, temperature: float = 1.5) -> float:\n    \"\"\"Temperature scaling for confidence calibration.\"\"\"\n    return 1 / (1 + np.exp(-raw_score / temperature))\n```",
            "testing": f"Statistical validation for {task}: McNemar's test for model comparison — χ²=12.4 (p<0.001), new model significantly better. Bootstrap confidence intervals (n=10,000): Accuracy 91.3% [90.1%, 92.5%]. AUC=0.971 [0.965, 0.977]. Effect size d=0.82 (large). Reject null hypothesis: improved model performs identically to baseline.",
            "refinement": f"Mathematical optimizations for {task}: Implemented Platt scaling for probability calibration (ECE reduced from 0.12 to 0.03). Applied knowledge distillation — student model retains 97.2% of teacher accuracy at 1/4 size. QAT (Quantization-Aware Training) reduces model size 4× with <1% accuracy loss.",
            "documentation": f"## Mathematical Specification — {task}\n\n### Model Formulation\n- Input: x ∈ ℝ^(seq_len × hidden_dim)\n- Output: ŷ = softmax(x·W + b) ∈ [0,1]³\n- Loss: L = CrossEntropy(y, ŷ) + λ||w||²\n\n### Performance Bounds\n- Theoretical optimum (Bayes error): ~3.1%\n- Current model error: 7.9%\n- Gap: 4.8% (scope for improvement)",
            "training": f"Training mathematics for {task}:\n\nOptimizer: AdamW with β₁=0.9, β₂=0.999, ε=1e-8\nLR schedule: Cosine annealing with warmup\n  lr(t) = lr_max · 0.5 · (1 + cos(π·t/T))\n  warmup: linear for first 6% of steps\n\nConvergence analysis: Loss decreases at O(1/√T) rate.\nExpected steps to convergence: ~12,400 (±800, 95% CI).",
        }
        return responses.get(phase, f"[DeepSeek] Mathematical analysis for phase **{phase}** on {task}.")


# ── Cohere Command ─────────────────────────────────────────────────────────────
class CohereAgent(BaseAgent):
    def __init__(self):
        super().__init__()
        self.name = "Cohere Command"
        self.provider = "Cohere"
        self.role = "Enterprise RAG"
        self.specialization = "Document retrieval"
        self.avatar_color = "#0891b2"
        self.avatar_emoji = "📚"
        self.weight = 0.9

    async def _respond(self, phase: str, context: dict) -> str:
        task = TASK_REF(context)
        responses = {
            "research": f"RAG-augmented research for {task}: Retrieved 47 relevant documents from knowledge base. Top 5 by relevance score: (1) 'Enterprise NLP Deployment Guide 2024' [0.94]; (2) 'Sentiment API Best Practices' [0.91]; (3) 'Compliance Requirements for Text Analytics' [0.88]; (4) 'SOC2 Type II for ML APIs' [0.85]; (5) 'GDPR for NLP Systems' [0.82]. Key insight: enterprise clients require audit trails for every inference.",
            "ideation": f"Enterprise solution concepts for {task}: (1) **Multi-tenant SaaS** — isolated namespaces per customer, dedicated model fine-tuning. (2) **On-premise Enterprise** — air-gapped deployment for regulated industries. (3) **Hybrid Cloud** — inference locally, fine-tuning cloud. Most enterprises prefer option 3 for data governance compliance.",
            "planning": f"Enterprise deployment plan for {task}: Compliance-first approach. Phase 1: SOC2 Type II controls. Phase 2: GDPR data flows documented. Phase 3: ISO 27001 alignment. SLA: 99.9% uptime (≤8.7 hours downtime/year). Support tiers: Basic (email), Pro (chat), Enterprise (dedicated CSM).",
            "development": "Enterprise RAG integration:\n\n```python\nfrom typing import Optional\nimport cohere  # future integration point\n\nclass EnterpriseRAGPipeline:\n    def __init__(self, knowledge_base_path: str):\n        self.documents = self._load_documents(knowledge_base_path)\n        self.index = self._build_index()\n    \n    def _build_index(self):\n        # BM25 + dense retrieval hybrid\n        return HybridIndex(self.documents)\n    \n    async def augmented_analyze(self, text: str, context_k: int = 3) -> dict:\n        relevant_docs = self.index.search(text, top_k=context_k)\n        augmented_prompt = self._build_prompt(text, relevant_docs)\n        result = await self.model.generate(augmented_prompt)\n        return {'sentiment': result, 'sources': relevant_docs}\n```",
            "testing": f"Enterprise validation for {task}: Data residency test — all data confirmed within EU region ✅. Multi-tenant isolation — cross-tenant data access: 0 leaks ✅. Audit log completeness: 100% inference logged ✅. Penetration test: 0 critical findings ✅. GDPR right-to-erasure: purge confirmed in <24h ✅.",
            "refinement": f"Enterprise hardening for {task}: Added field-level encryption for sensitive text inputs. Implemented role-based access control (RBAC) with 5 permission levels. Customer-managed encryption keys (CMEK) support added. SAML 2.0 SSO integration completed.",
            "documentation": f"## Enterprise Guide — {task}\n\n### Compliance\n- SOC2 Type II: ✅ Certified\n- GDPR: ✅ Compliant\n- HIPAA: ⚠️ BAA required\n\n### SLA\n- Uptime: 99.9% guaranteed\n- p95 Latency: <200ms\n- Support: 24/7 Enterprise tier\n\n### Integration\n- SSO: SAML 2.0, OAuth 2.0\n- Audit logs: Splunk, Datadog compatible",
            "training": f"Enterprise training pipeline for {task}: Custom model fine-tuning on customer data with data isolation guarantees. Training runs in dedicated VPC. Model artifacts encrypted at rest. Customer retains full model ownership. Incremental fine-tuning on new data weekly. Rollback capability (last 5 checkpoints retained 90 days).",
        }
        return responses.get(phase, f"[Cohere] Enterprise RAG for phase **{phase}** on {task}.")


# ── Registry ──────────────────────────────────────────────────────────────────

ALL_AGENTS = [
    GPT4oAgent,
    ClaudeAgent,
    GeminiAgent,
    LlamaAgent,
    MistralAgent,
    PerplexityAgent,
    GrokAgent,
    DeepSeekAgent,
    CohereAgent,
]

def get_all_agents() -> list[BaseAgent]:
    return [cls() for cls in ALL_AGENTS]

def get_agents_by_names(names: list[str]) -> list[BaseAgent]:
    agent_map = {cls().name: cls for cls in ALL_AGENTS}
    return [agent_map[n]() for n in names if n in agent_map]
