import { mockDraftTemplates } from '../data/mockDrafts'

const SLACK_USER_MAP = {
  "priya.sharma": "U04PRIYA",
  "james.okafor": "U04JAMES",
  "sofia.reyes": "U04SOFIA",
  "tom.chen": "U04TOMCH",
  "anika.patel": "U04ANIKA",
}

const RESOLVER_NAMES = {
  "priya.sharma": "Priya Sharma",
  "james.okafor": "James Okafor",
  "sofia.reyes": "Sofia Reyes",
  "tom.chen": "Tom Chen",
  "anika.patel": "Anika Patel",
}

export function normalizeTicket(rawTicket) {
  const resolution_thread = rawTicket.thread.map(t => t.body).join('\n\n')
  const word_count = resolution_thread.split(' ').length

  return {
    id: rawTicket.ticket_id,
    title: rawTicket.title,
    problem_context: rawTicket.description,
    resolution_thread,
    resolver_slack_id: SLACK_USER_MAP[rawTicket.resolver_id] || rawTicket.resolver_id,
    resolver_name: RESOLVER_NAMES[rawTicket.resolver_id] || rawTicket.resolver_id,
    category_tags: rawTicket.tags,
    category: rawTicket.category,
    word_count,
  }
}

export function generateDraft(normalizedTicket) {
  const template = mockDraftTemplates[normalizedTicket.category]
  const now = Date.now()
  return {
    ...template,
    draft_id: `draft-${normalizedTicket.id}`,
    ticket_id: normalizedTicket.id,
    resolver_slack_id: normalizedTicket.resolver_slack_id,
    resolver_name: normalizedTicket.resolver_name,
    status: 'pending',
    created_at: now,
    expires_at: now + 48 * 60 * 60 * 1000,
  }
}

export function buildArticle(draft, edits) {
  const merged = edits ? { ...draft, ...edits } : draft
  const now = Date.now()
  return {
    article_id: `KB-${now}`,
    ticket_id: merged.ticket_id,
    resolver_name: merged.resolver_name || 'Unknown',
    title: merged.title,
    problem_summary: merged.problem_summary,
    symptoms: merged.symptoms,
    root_cause: merged.root_cause,
    resolution_steps: merged.resolution_steps,
    affected_systems: merged.affected_systems,
    tags: merged.tags,
    confidence: merged.confidence,
    kb_url: `https://confluence.example.com/kb/${slugify(merged.title)}`,
    published_at: now,
  }
}

export function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}
