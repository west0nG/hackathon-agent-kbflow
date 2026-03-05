import { Check, X, Loader, Circle } from 'lucide-react'

const STAGE_DEFS = [
  { id: 'monitoring', label: 'Monitor' },
  { id: 'drafting', label: 'Draft' },
  { id: 'routing', label: 'Route' },
  { id: 'complete', label: 'Done' },
]

function StageIcon({ status, compact }) {
  const size = compact ? 14 : 16
  if (status === 'complete') return <Check size={size} className="text-emerald-500" />
  if (status === 'active') return <Loader size={size} className="text-blue-600 animate-spin" />
  if (status === 'failed') return <X size={size} className="text-red-500" />
  return <Circle size={size} className="text-slate-300" />
}

export default function PipelineStages({ stages, compact = false }) {
  const stageList = stages || STAGE_DEFS.map(s => ({ ...s, status: 'pending' }))

  return (
    <div className="flex items-center gap-0">
      {stageList.map((stage, idx) => (
        <div key={stage.id} className="flex items-center">
          <div className={`flex items-center gap-1.5 ${compact ? '' : 'flex-col'}`}>
            <div className={`flex items-center justify-center rounded-full border-2
              ${stage.status === 'complete' ? 'border-emerald-500 bg-emerald-50' :
                stage.status === 'active' ? 'border-blue-600 bg-blue-50' :
                stage.status === 'failed' ? 'border-red-500 bg-red-50' :
                'border-slate-200 bg-white'}
              ${compact ? 'w-6 h-6' : 'w-8 h-8'}`}>
              <StageIcon status={stage.status} compact={compact} />
            </div>
            {!compact && (
              <span className={`text-xs font-medium whitespace-nowrap
                ${stage.status === 'complete' ? 'text-emerald-600' :
                  stage.status === 'active' ? 'text-blue-600' :
                  stage.status === 'failed' ? 'text-red-500' :
                  'text-slate-400'}`}>
                {stage.label}
              </span>
            )}
          </div>
          {idx < stageList.length - 1 && (
            <div className={`${compact ? 'w-6 mb-0' : 'w-8 mb-4'} h-0.5 mx-1
              ${stage.status === 'complete' ? 'bg-emerald-400' : 'bg-slate-200'}`} />
          )}
        </div>
      ))}
    </div>
  )
}
