# AutoMod Visualiz

A workflow visualization and sandbox debugging platform for Reddit AutoModerator configurations built with Devvit, React Flow, and TypeScript.

`automod-visualiz` transforms complex AutoModerator YAML rules into interactive DAG-based moderation workflows with execution tracing, simulation, and dependency visualization.

---

# Features

## Workflow DAG Visualization

Visualize AutoModerator rules as an interactive dependency graph using React Flow.

Features:
- Rule relationship detection
- Dependency mapping
- Downstream moderation flow analysis
- Interactive node inspection
- Animated workflow edges

---

## AutoModerator Sandbox

Test AutoModerator rules without posting real content to your subreddit.

Simulate:
- submissions
- comments
- new users
- flair changes
- keyword matches
- moderation actions

---


## Rule Inspector

Inspect:
- rule YAML
- dependencies
- actions
- relationships
- execution reasoning

by selecting graph nodes.

---

## Modern Workflow UI

Built with:
- React Flow
- Monaco Editor
- TailwindCSS
- Framer Motion
- Zustand

Designed to feel like:
- GitHub Actions
- LangGraph
- DevTools workflow debugging tools

---

# Tech Stack

- Devvit
- React
- React Flow
- Vite
- Hono
- TailwindCSS
- Zustand
- Monaco Editor
- TypeScript
- Framer Motion

---

# Architecture

```txt
Moderator Surface
        ↓
Devvit Menu Entry
        ↓
WebView React App
        ↓
AutoModerator Parser
        ↓
Workflow DAG
        ↓
Sandbox + Playback
```

---

# Getting Started

> Requires Node.js 22+

## Install Dependencies

```bash
npm install
```

---

# Development

Run the app locally with Reddit live development:

```bash
npm run dev
```

This launches the Devvit development environment and opens the app inside Reddit.

---

# Build

```bash
npm run build
```

Builds:
- client
- server
- webview assets

---

# Deploy

```bash
npm run deploy
```

Uploads a new app version to Reddit.

---

# Launch / Publish

```bash
npm run launch
```

Publishes the app for review.

---

# Login

```bash
npm run login
```

Authenticate Devvit CLI with Reddit.

---

# Type Checking

```bash
npm run type-check
```

Runs:
- TypeScript
- ESLint
- formatting checks

---

# How It Works

## 1. Install App Into Subreddit

Install `automod-visualiz` into a moderator-owned subreddit.

---

## 2. Launch AutoMod Visualiz

Open the moderator workflow launcher from the supported Reddit moderator/app surface.

---

## 3. DAG Generation

The YAML is parsed into:
- rules
- relationships
- moderation actions
- execution dependencies

and rendered as an interactive workflow graph.

---

## 4. Sandbox Simulation

Test moderation scenarios safely:
- simulate posts/comments
- inspect triggered rules
- trace moderation outcomes
- debug workflow behavior

---

# Example Workflow

```yaml
---
type: any

author:
  account_age: "< 3 days"

set_flair:
  text: "NEWUSER"

---

type: any

author:
  flair_text: "NEWUSER"

body+title (includes-word): ["spam", "scam"]

action: remove
```

This produces a workflow relationship:

```txt
New User
    ↓
Assign Flair
    ↓
Spam Detection
    ↓
Remove Content
```

---

# Project Goals

`automod-visualiz` aims to make AutoModerator:
- understandable
- debuggable
- visual
- testable

for moderators managing complex subreddit automation workflows.

---

# Current Capabilities

- DAG workflow visualization
- YAML parsing
- Rule dependency analysis
- Sandbox simulation
- Execution playback
- Workflow inspection
- AutoModerator auto-loading
- Responsive workflow UI
## Devvit React Starter

A starter to build web applications on Reddit's developer platform

- [Devvit](https://developers.reddit.com/): A way to build and deploy immersive games on Reddit
- [Vite](https://vite.dev/): For compiling the webView
- [React](https://react.dev/): For UI
- [Hono](https://hono.dev/): For backend logic
- [Tailwind](https://tailwindcss.com/): For styles
- [TypeScript](https://www.typescriptlang.org/): For type safety

## Getting Started

> Make sure you have Node 22 downloaded on your machine before running!

1. Run `npm create devvit@latest --template=react`
2. Go through the installation wizard. You will need to create a Reddit account and connect it to Reddit developers
3. Copy the command on the success page into your terminal

## Commands

- `npm run dev`: Starts a development server where you can develop your application live on Reddit.
- `npm run build`: Builds your client and server projects
- `npm run deploy`: Uploads a new version of your app
- `npm run launch`: Publishes your app for review
- `npm run login`: Logs your CLI into Reddit
- `npm run type-check`: Type checks, lints, and prettifies your app

---

# Future Ideas

- Workflow validation
- Infinite loop detection
- Performance analysis
- Rule conflict detection
- Visual rule editor
- Multi-workflow comparison
- Moderation analytics
- Shared workflow templates

---

# Inspiration

Inspired by:
- GitHub Actions
- LangGraph
- Node-based workflow systems
- DevTools execution tracing

---