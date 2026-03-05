import { useState } from 'react'
import { CheckCircle, XCircle, Edit3 } from 'lucide-react'
import ConfidenceBadge from './ConfidenceBadge'
import EditModal from './EditModal'
import { formatExpiryCountdown } from '../utils/format'

export default function SlackMessage({ draft, ticket, onPublish, onEdit, onDiscard, expiresAt }) {
  const [editOpen, setEditOpen] = useState(false)

  const isDone = draft.status !== 'pending'
  const previewSteps = draft.resolution_steps.slice(0, 3)

  function handleSaveAndPublish(draftId, edits) {
    onEdit(draftId, edits)
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
        {/* Slack-style header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
          <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">KB</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900 text-sm">KBFlow Bot</span>
              <span className="text-xs text-slate-400">Now</span>
            </div>
            <p className="text-sm text-slate-700 mt-0.5">
              I drafted a KB article from your ticket — <span className="font-medium">{draft.title}</span>
            </p>
          </div>
        </div>

        {/* Draft preview */}
        <div className="px-5 py-4">
          <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold text-slate-900">{draft.title}</h3>
              <ConfidenceBadge level={draft.confidence} />
            </div>
            <p className="text-sm text-slate-600 mb-3">{draft.problem_summary}</p>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Resolution Steps (preview)</p>
              {previewSteps.map(step => (
                <div key={step.order} className="flex items-start gap-2 text-sm text-slate-700">
                  <span className="font-mono text-xs text-slate-400 mt-0.5 shrink-0">{step.order}.</span>
                  <span>{step.instruction}</span>
                </div>
              ))}
              {draft.resolution_steps.length > 3 && (
                <p className="text-xs text-slate-400 mt-1">+{draft.resolution_steps.length - 3} more steps</p>
              )}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-400">
                {draft.status === 'pending' ? formatExpiryCountdown(expiresAt) : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        {!isDone ? (
          <div className="flex items-center gap-2 px-5 pb-4">
            <button
              onClick={() => onPublish(draft.draft_id)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-lg transition-colors duration-150 shadow-sm"
            >
              <CheckCircle size={15} />
              Publish
            </button>
            <button
              onClick={() => setEditOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-lg transition-colors duration-150"
            >
              <Edit3 size={15} />
              Edit
            </button>
            <button
              onClick={() => onDiscard(draft.draft_id)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 active:bg-red-200 rounded-lg transition-colors duration-150"
            >
              <XCircle size={15} />
              Discard
            </button>
          </div>
        ) : (
          <div className={`mx-5 mb-4 px-4 py-3 rounded-lg flex items-center gap-2 text-sm font-medium
            ${draft.status === 'approved' || draft.status === 'edited'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-slate-100 text-slate-500'}`}>
            {(draft.status === 'approved' || draft.status === 'edited') ? (
              <><CheckCircle size={15} /> Published to KB</>
            ) : draft.status === 'discarded' ? (
              <><XCircle size={15} /> Draft discarded. No article will be published for this ticket.</>
            ) : (
              <><XCircle size={15} /> Draft expired.</>
            )}
          </div>
        )}
      </div>

      <EditModal
        draft={draft}
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSaveAndPublish={handleSaveAndPublish}
      />
    </>
  )
}
