import { useContext } from 'react'
import { AppContext } from '../context/AppContext'
import StatsCard from '../components/StatsCard'
import PipelineStages from '../components/PipelineStages'
import { Activity, CheckCircle, Clock, BookOpen, Zap } from 'lucide-react'
import { formatRelativeTime } from '../utils/format'

const STAGE_ORDER = ['monitoring', 'drafting', 'routing', 'complete']

function jobToStages(job) {
  const stageIdx = STAGE_ORDER.indexOf(job.stage)
  return [
    { id: 'monitoring', label: 'Monitor', status: stageIdx > 0 ? 'complete' : stageIdx === 0 ? 'active' : 'pending' },
    { id: 'drafting', label: 'Draft', status: stageIdx > 1 ? 'complete' : stageIdx === 1 ? 'active' : stageIdx === -1 && job.stage === 'insufficient_content' ? 'failed' : 'pending' },
    { id: 'routing', label: 'Route', status: stageIdx > 2 ? 'complete' : stageIdx === 2 ? 'active' : 'pending' },
    { id: 'complete', label: 'Done', status: job.stage === 'complete' ? 'complete' : job.stage === 'failed' ? 'failed' : 'pending' },
  ]
}

function getActivityLog(drafts, published, pipeline) {
  const events = []

  pipeline.history.forEach(job => {
    events.push({
      id: `job-${job.job_id}`,
      type: job.stage === 'complete' ? 'routed' : job.stage,
      message: job.stage === 'complete'
        ? `Draft routed for approval — ${job.ticket_title}`
        : job.stage === 'insufficient_content'
        ? `Skipped (insufficient content) — ${job.ticket_title}`
        : `Pipeline ${job.stage} — ${job.ticket_title}`,
      time: job.completed_at || job.started_at,
    })
  })

  published.forEach(article => {
    events.push({
      id: `pub-${article.article_id}`,
      type: 'published',
      message: `Published — ${article.title}`,
      time: article.published_at,
    })
  })

  drafts.filter(d => d.status === 'discarded').forEach(draft => {
    events.push({
      id: `disc-${draft.draft_id}`,
      type: 'discarded',
      message: `Draft discarded — ${draft.title}`,
      time: draft.created_at,
    })
  })

  return events.sort((a, b) => b.time - a.time).slice(0, 10)
}

const eventColors = {
  published: 'text-emerald-600 bg-emerald-50',
  routed: 'text-blue-600 bg-blue-50',
  discarded: 'text-slate-500 bg-slate-100',
  insufficient_content: 'text-amber-600 bg-amber-50',
}

export default function Dashboard() {
  const { pipeline, drafts, published } = useContext(AppContext)

  const pendingCount = drafts.filter(d => d.status === 'pending').length
  const todayStart = new Date().setHours(0, 0, 0, 0)
  const publishedToday = published.filter(a => a.published_at > todayStart).length
  const totalProcessed = pipeline.history.length + pipeline.activeJobs.length
  const avgDraftTimeMs = pipeline.history.filter(j => j.completed_at && j.stage === 'complete').length > 0
    ? pipeline.history.filter(j => j.completed_at && j.stage === 'complete')
        .reduce((sum, j) => sum + (j.completed_at - j.started_at), 0) /
      pipeline.history.filter(j => j.completed_at && j.stage === 'complete').length
    : 3900

  const activityLog = getActivityLog(drafts, published, pipeline)

  return (
    <div className="page-enter">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Live pipeline overview and knowledge base metrics</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatsCard
          label="Total Processed"
          value={totalProcessed}
          icon={<Activity size={24} />}
          trend={{ direction: 'up', label: 'All time' }}
        />
        <StatsCard
          label="Pending Approval"
          value={pendingCount}
          icon={<Clock size={24} />}
          accentColor="#F59E0B"
          trend={pendingCount > 0 ? { direction: 'neutral', label: 'Awaiting review' } : undefined}
        />
        <StatsCard
          label="Published Today"
          value={publishedToday}
          icon={<CheckCircle size={24} />}
          accentColor="#10B981"
          trend={{ direction: publishedToday > 0 ? 'up' : 'neutral', label: 'Articles added to KB' }}
        />
        <StatsCard
          label="Avg Draft Time"
          value={`${(avgDraftTimeMs / 1000).toFixed(1)}s`}
          icon={<Zap size={24} />}
          accentColor="#8B5CF6"
          trend={{ direction: 'down', label: 'Per ticket' }}
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Active pipelines */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Active Pipelines</h2>
            {pipeline.activeJobs.length > 0 && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {pipeline.activeJobs.length} running
              </span>
            )}
          </div>
          <div className="p-5">
            {pipeline.activeJobs.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <Activity size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No active pipelines</p>
                <p className="text-xs mt-1">Go to Simulate to trigger a ticket</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pipeline.activeJobs.map(job => (
                  <div key={job.job_id} className="bg-slate-50 rounded-lg p-3">
                    <p className="text-sm font-medium text-slate-800 mb-2 truncate">{job.ticket_title}</p>
                    <PipelineStages stages={jobToStages(job)} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
          </div>
          <div className="p-5">
            {activityLog.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <BookOpen size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No activity yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {activityLog.map(event => (
                  <div key={event.id} className="flex items-start gap-3 py-2">
                    <span className={`shrink-0 mt-0.5 px-1.5 py-0.5 rounded text-xs font-medium ${eventColors[event.type] || 'text-slate-500 bg-slate-100'}`}>
                      {event.type === 'published' ? 'Published' :
                       event.type === 'routed' ? 'Queued' :
                       event.type === 'discarded' ? 'Discarded' : 'Skipped'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 truncate">{event.message}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{formatRelativeTime(event.time)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
