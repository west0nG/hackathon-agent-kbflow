# Demo Review

## Verdict: PASS

## Routing Check

- `/` → `Dashboard` — PASS. Index route renders Dashboard via nested Route.
- `/approvals` → `ApprovalQueue` — PASS. Route defined and Link in ApprovalQueue's empty state (`to="/simulate"`) targets an existing route.
- `/library` → `KBLibrary` — PASS. Route defined, no outbound Link references.
- `/simulate` → `Simulate` — PASS. Route defined, "Trigger Random Ticket" and per-card buttons are functional.
- Sidebar NavLinks: all four destinations (`/`, `/approvals`, `/library`, `/simulate`) match defined routes exactly. The `end` prop on the Dashboard NavLink correctly prevents it from matching all sub-paths. No dead ends.

## Data Flow Check

- **Dashboard**: reads `pipeline`, `drafts`, `published` from `AppContext`. Stats calculations are correct. `getActivityLog` correctly combines pipeline history, published articles, and discarded drafts. All fields referenced (`job.job_id`, `job.stage`, `job.ticket_title`, `job.completed_at`, `job.started_at`, `article.article_id`, `article.title`, `article.published_at`) are populated by the reducer and pipeline hook. PASS.
- **ApprovalQueue**: reads `drafts`, `approveDraft`, `editAndPublishDraft`, `discardDraft`, `dispatch` from `AppContext`. All five are exported from the context value object. `SlackMessage` receives `draft`, `ticket`, `onPublish`, `onEdit`, `onDiscard`, `expiresAt` — all supplied correctly. PASS.
- **KBLibrary**: reads `published` from `AppContext`. Filtering logic on `title`, `tags`, and `problem_summary` references fields present in both `INITIAL_PUBLISHED` entries and `buildArticle` output. `ArticleCard` references `article.title`, `article.confidence`, `article.problem_summary`, `article.tags`, `article.resolver_name`, `article.ticket_id`, `article.published_at`, `article.kb_url` — all present. PASS.
- **Simulate**: reads `triggerTicket`, `pipeline` from `AppContext`. `mockTickets` import resolves correctly from `src/data/mockTickets.js`. All ticket fields used (`ticket_id`, `title`, `description`, `tags`, `category`) are present in the mock data. PASS.
- **usePipeline**: calls `normalizeTicket` and `generateDraft` from `utils/pipeline`. `normalizeTicket` expects `rawTicket.thread`, `.ticket_id`, `.title`, `.description`, `.resolver_id`, `.tags`, `.category` — all present in `mockTickets`. `generateDraft` looks up `mockDraftTemplates[normalizedTicket.category]`; all five category keys (`vpn_network`, `auth_sso`, `hardware`, `software_install`, `access_permissions`) are present in `mockDrafts.js`. PASS.
- **EditModal**: state initialized from `draft.title`, `draft.problem_summary`, `draft.resolution_steps` — all present on draft objects. On save, calls `onSaveAndPublish(draft.draft_id, edits)` which maps to `editAndPublishDraft` via `AppContext`. PASS.

## Functionality Check

- **Pipeline simulation**: Triggering a ticket dispatches `ADD_JOB`, then sequences through `monitoring → drafting → routing → complete` with real async delays (800ms + 2500ms + 600ms). Active job count badge in sidebar updates reactively. PASS.
- **Approval Queue — Publish**: `approveDraft` calls `buildArticle(draft)` and dispatches `PUBLISH_DRAFT`, which removes the draft from pending and prepends the article to `published`. PASS.
- **Approval Queue — Edit & Publish**: `EditModal` allows editing title, problem summary, and all resolution steps. On save, `editAndPublishDraft` merges edits and calls `buildArticle`. PASS.
- **Approval Queue — Discard**: dispatches `UPDATE_DRAFT_STATUS` with `status: 'discarded'`. Draft moves to Resolved section with correct "Draft discarded" message. PASS.
- **Approval Queue — Expiry**: A `setInterval` (60s) checks `expires_at` against `Date.now()` and dispatches `UPDATE_DRAFT_STATUS` with `status: 'expired'` for overdue pending drafts. PASS.
- **KB Library — Search**: filters on `title`, `tags`, and `problem_summary` fields. Clear (X) button resets query. PASS.
- **KB Library — Tag filter**: clicking a tag pill sets `activeTag`; clicking again toggles it off. Only articles containing the tag are shown. PASS.
- **Simulate — per-ticket trigger**: button is disabled while the ticket's job is in `activeJobs`, preventing duplicate pipeline runs. PASS.
- **Simulate — random trigger**: picks a random ticket from `mockTickets` and calls `triggerTicket`. PASS.
- **Pipeline stages visualization**: `PipelineStages` correctly maps stage index to complete/active/pending/failed states in both full and compact modes. PASS.
- **Confidence badge**: renders correct color/label for `high`, `medium`, `low`. Defaults to `medium` style for unknown values. PASS.
- **Sidebar badge**: pending approval count badge and active pipeline count update reactively via `AppContext`. PASS.

One minor note: `ArticleCard`'s `onClick` prop is passed `() => {}` (no-op) from `KBLibrary`. This means cards are not navigable to a detail view, but no detail route exists in the design — this is intentional for the demo scope and does not break anything visible to the audience.

## Build Status

PASS — `vite build` completed in ~1.09s with no errors or warnings.

```
dist/index.html                   0.71 kB │ gzip:  0.39 kB
dist/assets/index-BJGjrzZM.css   22.57 kB │ gzip:  5.08 kB
dist/assets/index-DS3dYxeB.js   283.02 kB │ gzip: 89.68 kB
```

## Issues Found

None. The demo is fully functional end-to-end.
