import { useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import SlackMessage from '../components/SlackMessage'
import { PlayCircle, CheckSquare } from 'lucide-react'

export default function ApprovalQueue() {
  const { drafts, approveDraft, editAndPublishDraft, discardDraft, dispatch } = useContext(AppContext)

  // Expire drafts past deadline
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now()
      drafts.forEach(draft => {
        if (draft.status === 'pending' && draft.expires_at < now) {
          dispatch({ type: 'UPDATE_DRAFT_STATUS', payload: { draft_id: draft.draft_id, status: 'expired' } })
        }
      })
    }, 60000)
    return () => clearInterval(interval)
  }, [drafts, dispatch])

  const pendingDrafts = drafts.filter(d => d.status === 'pending')
  const resolvedDrafts = drafts.filter(d => d.status !== 'pending')

  function handleEdit(draftId, edits) {
    editAndPublishDraft(draftId, edits)
  }

  return (
    <div className="page-enter">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">Approval Queue</h1>
        <p className="text-sm text-slate-500 mt-1">
          Review and approve AI-drafted KB articles before they're published
        </p>
      </div>

      {pendingDrafts.length === 0 && resolvedDrafts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-16 text-center">
          <CheckSquare size={48} className="mx-auto mb-4 text-slate-300" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">No drafts yet</h3>
          <p className="text-sm text-slate-400 mb-6">
            Trigger a ticket close event to generate a KB draft for approval.
          </p>
          <Link
            to="/simulate"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-colors duration-150 shadow-sm"
          >
            <PlayCircle size={16} />
            Go to Simulate
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {pendingDrafts.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <h2 className="text-base font-semibold text-slate-800">
                  Pending Review
                </h2>
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                  {pendingDrafts.length}
                </span>
              </div>
              <div className="space-y-4">
                {pendingDrafts.map(draft => (
                  <SlackMessage
                    key={draft.draft_id}
                    draft={draft}
                    ticket={{ id: draft.ticket_id, title: draft.title }}
                    onPublish={approveDraft}
                    onEdit={handleEdit}
                    onDiscard={discardDraft}
                    expiresAt={draft.expires_at}
                  />
                ))}
              </div>
            </div>
          )}

          {resolvedDrafts.length > 0 && (
            <div>
              <h2 className="text-base font-semibold text-slate-500 mb-4">Resolved</h2>
              <div className="space-y-4">
                {resolvedDrafts.map(draft => (
                  <SlackMessage
                    key={draft.draft_id}
                    draft={draft}
                    ticket={{ id: draft.ticket_id, title: draft.title }}
                    onPublish={approveDraft}
                    onEdit={handleEdit}
                    onDiscard={discardDraft}
                    expiresAt={draft.expires_at}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
