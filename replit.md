# IDEAL FLOW — AI Content Automation Studio for Interior Design

## Overview

A full-stack web application that helps interior design creators automate their social media content workflow — from AI-powered image/video generation to multi-platform publishing.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/ideal-flow)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **UI**: Tailwind CSS, shadcn/ui components, Framer Motion
- **Charts**: Recharts

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## App Structure

### Pages
- `/` — Landing page (Welcome to IDEAL FLOW, Demo CTA, feature cards)
- `/dashboard` — Stats overview, weekly chart, recent content
- `/automation` — 3-step content generation wizard
- `/content` — Content gallery with video/image editing, publish, download
- `/history` — Previous generations with engagement stats
- `/integrations` — Connect YouTube, Instagram, Pinterest, ChatGPT, webhooks
- `/settings` — Profile, appearance, notification prefs

### Database Tables
- `content` — Generated images and videos with metadata
- `integrations` — Social media platform connections
- `user_settings` — User profile and preferences

### API Routes
All under `/api`:
- `POST /automation/generate` — Generate AI content
- `GET /automation/pinterest-suggestions` — Pinterest style pins
- `GET /automation/style-presets` — Style preset grid
- `GET /content` — List content (with type/status filters)
- `GET /content/summary` — Content stats
- `GET|PATCH|DELETE /content/:id` — CRUD content
- `POST /content/:id/publish` — Publish to platforms
- `POST /content/:id/regenerate` — Regenerate content
- `GET /history` — Generation history
- `GET /history/stats` — Overall stats
- `GET /integrations` — List integrations
- `POST /integrations/:id/connect|disconnect` — Toggle connections
- `GET|PATCH /settings` — User settings
- `GET /dashboard/overview` — Dashboard stats + weekly activity

## Design
- Warm terracotta/amber accent (`hsl(25 75% 55%)`)
- Playfair Display serif + Plus Jakarta Sans sans-serif
- Dark sidebar with light content area
- Card-based layout with smooth framer-motion transitions

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
