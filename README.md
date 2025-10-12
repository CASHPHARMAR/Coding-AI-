# CodeVerse AI — Master (v2.0)

An intelligent, collaborative, deployable IDE where AI writes production-quality code, iterates on runtime errors, and supports real-time multi-user editing.

## Quickstart

1) Install dependencies
```bash
npm install
```

2) Create `.env.local`
```bash
cp .env.example .env.local
# fill values for OPENAI_API_KEY, NEXT_PUBLIC_POCKETBASE_URL, etc.
```

3) Run dev
```bash
npm run dev
```

4) (Optional) Self-host dependencies via Docker
```bash
docker-compose up -d
```

## Tech Stack
- Next.js (Pages), React 18, TailwindCSS, Framer Motion
- Monaco Editor for code editing
- Yjs + y-webrtc for realtime CRDT
- PocketBase for auth/DB/storage
- OpenAI GPT-4o for AI
- Piston API for secure code execution
- Stripe for payments

## PocketBase Collections (schema)
Import the JSON from `AI/pocketbase-schema.json` or create collections:
- users: id, email, username, plan, created
- projects: id, owner_id, name, files (json), is_public (bool), tags, preview_url, created, updated
- collaborators: project_id, user_id, role (owner/editor/viewer)
- sessions: project_id, yjs_state (binary/text)
- history: project_id, file_id, version_number, diff, snapshot, created_by, created_at
- public_projects: pointer to projects with metadata
- subscriptions: user_id, plan, expiry, stripe_subscription_id

## Security and Sandboxing
- All code runs via Piston or a Docker runner — never on host
- CPU/memory/time limits enforced. No network egress in runners
- Rate-limit expensive endpoints and require auth for AI runs and deploys

## Deploy
- Provide a Vercel or Netlify token in env
- Use Deploy modal in the app or POST to `/api/deploy`

## After Build Suggestions
- Use a WebSocket Yjs provider for scale
- Move embeddings to a vector DB (Milvus, Pinecone)
- Add Stripe webhooks and subscription management
- Harden runner sandboxing and perform regular audits

---

See pages and API routes for implementation details, prompt engineering snippets, and the runtime feedback loop.
