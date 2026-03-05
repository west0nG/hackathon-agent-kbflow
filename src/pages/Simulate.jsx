import { useContext, useState } from 'react'
import { AppContext } from '../context/AppContext'
import { mockTickets } from '../data/mockTickets'
import PipelineStages from '../components/PipelineStages'
import { PlayCircle, Shuffle, Tag, CheckCircle, XCircle, Loader } from 'lucide-react'

const CATEGORY_COLORS = {
  vpn_network: 'bg-blue-100 text-blue-700',
  auth_sso: 'bg-purple-100 text-purple-700',
  hardware: 'bg-amber-100 text-amber-700',
  software_install: 'bg-emerald-100 text-emerald-700',
  access_permissions: 'bg-red-100 text-red-700',
}

const CATEGORY_LABELS = {
  vpn_network: 'VPN / Network',
  auth_sso: 'Auth / SSO',
  hardware: 'Hardware',
  software_install: 'Software',
  access_permissions: 'Permissions',
}

const STAGE_ORDER = ['monitoring', 'drafting', 'routing', 'complete']

function jobToStages(job) {
  const stageIdx = STAGE_ORDER.indexOf(job.stage)
  return [
    { id: 'monitoring', label: 'Monitor', status: stageIdx > 0 ? 'complete' : stageIdx === 0 ? 'active' : 'pending' },
    { id: 'drafting', label: 'Draft', status: stageIdx > 1 ? 'complete' : stageIdx === 1 ? 'active' : stageIdx === -1 ? 'failed' : 'pending' },
    { id: 'routing', label: 'Route', status: stageIdx > 2 ? 'complete' : stageIdx === 2 ? 'active' : 'pending' },
    { id: 'complete', label: 'Done', status: job.stage === 'complete' ? 'complete' : job.stage === 'failed' ? 'failed' : 'pending' },
  ]
}

function StatusBadge({ stage }) {
  if (stage === 'complete') return (
    <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
      <CheckCircle size={11} /> Complete
    </span>
  )
  if (stage === 'failed' || stage === 'insufficient_content') return (
    <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
      <XCircle size={11} /> Failed
    </span>
  )
  return (
    <span className="flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
      <Loader size={11} className="animate-spin" /> Running
    </span>
  )
}

export default function Simulate() {
  const { triggerTicket, pipeline } = useContext(AppContext)

  function handleTrigger(ticket) {
    triggerTicket(ticket)
  }

  function handleRandom() {
    const ticket = mockTickets[Math.floor(Math.random() * mockTickets.length)]
    handleTrigger(ticket)
  }

  const allJobs = [...pipeline.activeJobs, ...pipeline.history]

  return (
    <div className="page-enter">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Simulate</h1>
          <p className="text-sm text-slate-500 mt-1">
            Trigger mock ticket-close events to demo the KBFlow pipeline
          </p>
        </div>
        <button
          onClick={handleRandom}
          className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-colors duration-150 shadow-sm"
        >
          <Shuffle size={16} />
          Trigger Random Ticket
        </button>
      </div>

      {allJobs.length > 0 && (
        <div className="mb-6 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Pipeline Jobs</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {allJobs.map(job => (
              <div key={job.job_id} className="px-5 py-3 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{job.ticket_title}</p>
                  <p className="text-xs text-slate-400 font-mono">{job.ticket_id}</p>
                </div>
                <PipelineStages stages={jobToStages(job)} compact={true} />
                <StatusBadge stage={job.stage} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {mockTickets.map(ticket => {
          const job = allJobs.find(j => j.ticket_id === ticket.ticket_id)
          const isActive = pipeline.activeJobs.some(j => j.ticket_id === ticket.ticket_id)

          return (
            <div key={ticket.ticket_id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 p-5">
              <div className="flex items-start gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-slate-400">{ticket.ticket_id}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[ticket.category] || 'bg-slate-100 text-slate-600'}`}>
                      {CATEGORY_LABELS[ticket.category] || ticket.category}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 leading-snug">{ticket.title}</h3>
                </div>
              </div>

              <p className="text-xs text-slate-500 mb-3 line-clamp-2">{ticket.description}</p>

              <div className="flex items-center gap-1.5 mb-4 flex-wrap">
                <Tag size={11} className="text-slate-400" />
                {ticket.tags.slice(0, 3).map(tag => (
                  <span key={tag} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">{tag}</span>
                ))}
                {ticket.tags.length > 3 && <span className="text-xs text-slate-400">+{ticket.tags.length - 3}</span>}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleTrigger(ticket)}
                  disabled={isActive}
                  className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150
                    ${isActive
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'}`}
                >
                  {isActive ? (
                    <><Loader size={14} className="animate-spin" /> Processing...</>
                  ) : (
                    <><PlayCircle size={14} /> Close Ticket</>
                  )}
                </button>
                {job && !isActive && (
                  <StatusBadge stage={job.stage} />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
