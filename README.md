# Lumen — AI Customer Support Platform

An enterprise-grade customer support workspace that brings conversations, AI assistance, automation, knowledge management, analytics, team operations, and governance into one product.

[Live demo](https://lumen-support-os.lftravaglini.chatgpt.site/) · Built as a portfolio case study by [Luis Travaglini](https://github.com/LuisTravaglini)

![Lumen product overview](public/og.png)

## Why Lumen

Support teams often work across disconnected inboxes, documentation tools, dashboards, and AI assistants. Lumen explores a unified operating system where agents can understand customer context, act quickly, and keep humans in control of every customer-facing decision.

## Product highlights

- **Omnichannel inbox** for email, chat, and Slack conversations
- **AI Copilot** for reply drafting, thread summaries, and tone refinement
- **SLA and priority controls** for urgent and high-value accounts
- **Automation builder** for routing, escalation, and operational workflows
- **Knowledge workspace** for approved help content and AI grounding
- **Analytics dashboard** for volume, CSAT, response time, resolution time, and channel mix
- **Team operations** with capacity, performance, and availability views
- **Enterprise settings** for channels, AI behavior, SLAs, security, and data privacy
- **Responsive interface** designed for desktop and mobile workflows

## AI behavior

The Copilot endpoint uses the OpenAI Responses API when `OPENAI_API_KEY` is available and the selected OpenAI project has active API credit. The interface labels each generated result as **Live** or **Demo** so the behavior is never ambiguous.

Without usable API access, the application remains fully explorable and returns safe demo responses. API keys are server-side only and are never exposed to the browser.

## Tech stack

- Next.js 16 and React 19
- TypeScript
- OpenAI Responses API
- Tailwind CSS 4
- vinext, Vite, and Cloudflare runtime tooling
- Drizzle ORM foundation for future persistence

## Run locally

Requirements: Node.js `22.13.0` or newer.

```bash
git clone https://github.com/LuisTravaglini/lumen-ai-customer-support-platform.git
cd lumen-ai-customer-support-platform
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL shown in the terminal. An OpenAI key is optional because the product includes a demo fallback.

## Environment variables

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-5.6-sol
```

Never commit `.env.local` or a real API key. The repository ignores environment files by default.

## Quality checks

```bash
npm run lint
npm test
```

## Current scope

This repository is a polished product prototype and portfolio case study. It demonstrates the product experience and a working server-side AI integration. Production deployment would additionally require persistent storage, authentication and authorization, provider webhooks, audit logging, observability, and compliance controls.

## Roadmap

- Connect live email, chat, WhatsApp, and Slack providers
- Add persistent organizations, users, conversations, and knowledge sources
- Introduce role-based access control and audit logs
- Add retrieval-augmented knowledge grounding with citations
- Add AI evaluations, quality review queues, and cost monitoring

## Author

**Luis Travaglini**

Full-stack developer focused on modern SaaS products and AI-powered customer experiences.
