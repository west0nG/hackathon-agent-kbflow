import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

export default function EditModal({ draft, isOpen, onClose, onSaveAndPublish }) {
  const [title, setTitle] = useState('')
  const [problemSummary, setProblemSummary] = useState('')
  const [steps, setSteps] = useState([])

  useEffect(() => {
    if (draft) {
      setTitle(draft.title)
      setProblemSummary(draft.problem_summary)
      setSteps(draft.resolution_steps.map(s => s.instruction))
    }
  }, [draft])

  if (!isOpen || !draft) return null

  function handleSave() {
    onSaveAndPublish(draft.draft_id, {
      title,
      problem_summary: problemSummary,
      resolution_steps: steps.map((instruction, idx) => ({ order: idx + 1, instruction })),
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-enter">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col modal-enter">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Edit Draft Article</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Problem Summary</label>
            <textarea
              value={problemSummary}
              onChange={e => setProblemSummary(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Resolution Steps</label>
            <div className="space-y-2">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="mt-2 text-xs font-mono text-slate-400 w-5 shrink-0">{idx + 1}.</span>
                  <textarea
                    value={step}
                    onChange={e => {
                      const updated = [...steps]
                      updated[idx] = e.target.value
                      setSteps(updated)
                    }}
                    rows={2}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors duration-150"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-colors duration-150 shadow-sm"
          >
            Save & Publish
          </button>
        </div>
      </div>
    </div>
  )
}
