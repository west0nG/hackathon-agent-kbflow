# KBFlow

> Built by Hackathon Agents

## What is this?

**KBFlow** is a multi-agent ITSM integration that helps IT support technicians at mid-size companies capture institutional knowledge by automatically drafting a structured KB article the moment a supp

## Solution

Knowledge is captured at the exact moment it exists — when the ticket closes — with zero additional effort from the technician. The technician receives a polished draft and approves or discards it in one click. No context-switching, no authoring, no friction. The KB grows automatically as work happens.

---

## Tech Stack

- **Framework**: React 18 + Vite
- **UI**: Tailwind CSS (via @tailwindcss/vite plugin)
- **Router**: react-router-dom v6
- **Additional Dependencies**:
  - `lucide-react` — icon library (lightweight, tree-shakeable; used for pipeline stage icons, status indicators, nav icons)
- **AI/API Strategy**: All AI processing is fully mocked. The KB Draft Generator uses a map of pre-written draft objects keyed by ticket category. Pipeline stages simulate latency via `setTimeout` (Monitor: 800ms, Draft Generator: 2500ms, Approval Router dispatch: 600ms, KB Publisher: 900ms). No external API calls anywhere in the demo.

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
demo/
├── src/
│   ├── components/
│   │   ├── Layout.jsx            # App shell: sidebar + main content area
│   │   ├── Sidebar.jsx           # Left nav with links to all pages + live pipeline badge
│   │   ├── PipelineStages.jsx    # Horizontal stage-progress tracker for a single job
│   │   ├── SlackMessage.jsx      # Slack Block Kit-style approval card (Publish/Edit/Discard)
│   │   ├── EditModal.jsx         # Full-screen modal for editing draft fields before publish
│   │   ├── ConfidenceBadge.jsx   # Pill badge: High (green) / Medium (amber) / Low (red)
│   │   ├── StatsCard.jsx         # Metric tile used on Dashboard (label + value + trend)
│   │   └── ArticleCard.jsx       # KB article summary card used in KBLibrary
│   ├── pages/
│   │   ├── Dashboard.jsx         # Overview: stats row + live pipeline feed + recent activity log
│   │   ├── ApprovalQueue.jsx     # Pending drafts list rendered as SlackMessage cards
│   │   ├── KBLibrary.jsx         # Searchable grid of published KB articles
│   │   └── Simulate.jsx          # Demo control panel: trigger ticket close events manually
│   ├── data/
│   │   ├── mockTickets.js        # Array of realistic mock ticket payloads (5 tickets)
│   │   └── mockDrafts.js         # Pre-written draft article objects keyed by ticket category
│   ├── hooks/
│   │   └── usePipeline.js        # Async pipeline runner: drives stage transitions with delays
│   ├── context/
│   │   └── AppContext.jsx        # Global state provider: pipeline jobs, drafts queue, published articles
│   ├── utils/
│   │   └── pipeline.js           # Pure functions: normalizeTicket(), generateDraft(), buildArticle()
│   ├── App.jsx                   # Router setup with Layout wrapper
│   ├── main.jsx                  # React DOM entry point
│   └── index.css                 # Tailwind directives + custom font import
├── index.html
├── package.json
└── vite.config.js
```

---

*This project was built autonomously by Hackathon Agents — an AI system that discovers problems, designs products, and builds demos without human intervention.*
