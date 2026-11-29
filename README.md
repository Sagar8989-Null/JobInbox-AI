# Placement AI

**Turn placement emails into a searchable opportunity and application tracker.**

Placement AI is a local-first project that uses an Ollama language model to classify placement-related emails, extract job details, and save opportunities to SQLite. A React dashboard lets you review opportunities and track each application through its hiring stages.

> Gmail ingestion is not connected yet. You can submit email data to the API directly, or build an n8n workflow that calls it. Review AI-extracted details against the original email before acting.

## What it does

- Classifies messages as job opportunities, assessments, interviews, selections, rejections, or other.
- Extracts company, role, compensation, eligibility, deadline, location, and application URL.
- Stores recognized placement emails locally in SQLite and deduplicates by Gmail message ID.
- Shows a dashboard, opportunity details, and application status tracking.
- Runs the frontend, API, n8n, and Ollama together in one Docker container.

## Screens

- **Dashboard:** opportunity and application counts at a glance.
- **Opportunities:** browse and inspect extracted placement details.
- **Applications:** filter and update statuses such as Applied, Assessment, Interview, Selected, and Rejected.
- **Settings:** view the current application configuration.

## Stack

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| API | Node.js, Express, TypeScript |
| AI | Ollama, `qwen2.5:1.5b` |
| Data | SQLite, Drizzle ORM |
| Automation | n8n (included in the Docker image; Gmail flow setup is manual) |

## Run everything with Docker

Requirements: Docker Engine or Docker Desktop. The first startup downloads the Ollama model and can take several minutes. The image may also use substantial disk space for the model and dependencies.

```bash
docker build -t placement-ai .
docker run -d --name placement-ai \
  -p 5173:5173 \
  -p 3000:3000 \
  -p 5678:5678 \
  -p 11434:11434 \
  -v placement-ai-data:/data \
  placement-ai
```

Open the services:

| Service | URL |
| --- | --- |
| Web app | <http://localhost:5173> |
| API health | <http://localhost:3000/api/health> |
| n8n | <http://localhost:5678> |
| Ollama | <http://localhost:11434> |

The named volume keeps SQLite data, n8n settings, and downloaded models across container restarts. Configure n8n on first visit. For logs, run `docker logs -f placement-ai`; to stop the container, run `docker stop placement-ai`.

### Optional environment settings

The container defaults to `qwen2.5:1.5b`, enables AI, and connects the API to Ollama inside the container. You can override settings at startup:

```bash
docker run -d --name placement-ai \
  -p 5173:5173 -p 3000:3000 -p 5678:5678 -p 11434:11434 \
  -v placement-ai-data:/data \
  -e MODEL_ID=qwen2.5:1.5b \
  placement-ai
```

`DATABASE_PATH`, `MODEL_ID`, `OLLAMA_URL`, and `AI_ENABLED` are supported. Keep credentials in a private environment file; never commit secrets, OAuth tokens, or real emails.

## Run the app locally

Requirements: Node.js 20 or newer, npm, and Ollama with the model pulled locally.

```bash
ollama pull qwen2.5:1.5b
npm ci
npm run dev
```

In a second terminal, start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

The API is available at <http://localhost:3000> and Vite serves the UI at <http://localhost:5173>. The API defaults to `http://localhost:11434/api/chat` for Ollama. You can override `PORT`, `MODEL_ID`, `OLLAMA_URL`, and `DATABASE_PATH` with environment variables.

## API

### `GET /api/health`

Returns an API health response.

### `GET /api/emails`

Returns saved placement email records.

### `POST /api/analyze`

Classifies and analyzes an email. A record is saved when the message is classified as a placement-related type other than `OTHER`.

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "gmail_message_id": "demo-001",
    "sender": "placements@example.com",
    "subject": "Accenture hiring Associate Software Engineer",
    "body": "Accenture is hiring. Package: 4.5 LPA. Eligibility: B.Tech CSE."
  }'
```

The response includes the classification, extracted details, and save result. Requests without a Gmail message ID can be repeated as separate records; use a unique ID when testing deduplication.

### `PATCH /api/emails/:id/status`

Updates an opportunity's application status:

```json
{
  "status": "APPLIED"
}
```

Supported statuses: `NOT_APPLIED`, `APPLIED`, `ASSESSMENT`, `INTERVIEW`, `SELECTED`, and `REJECTED`.

## n8n and Gmail

n8n is included in the all-in-one image, but Gmail OAuth and an importable workflow are not configured by the project yet. To connect an n8n workflow in this container, send an HTTP Request node to `http://127.0.0.1:3000/api/analyze` with the email's `gmail_message_id`, `sender`, `subject`, and `body` fields. Start with a test message and add a manual review step before enabling automatic processing.

## Project layout

```text
ai-engine/    Classification and extraction prompts and services
backend/      Express routes, controllers, and email services
database/     SQLite schema and connection
docker/       Process startup configuration for the all-in-one image
frontend/     React dashboard and opportunity tracker
```

## Development

```bash
npm run typecheck
npm run build
```

## Notes

- AI output may be incomplete or incorrect. Confirm details with the original email.
- Gmail integration is a future setup task; email analysis is currently initiated through the API.
- Keep `.env`, credentials, tokens, database files, and private email content out of source control.
