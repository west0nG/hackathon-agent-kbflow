import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function StatsCard({ label, value, icon, trend, accentColor = '#2563EB' }) {
  const TrendIcon = trend?.direction === 'up' ? TrendingUp : trend?.direction === 'down' ? TrendingDown : Minus
  const trendColor = trend?.direction === 'up' ? 'text-emerald-600' : trend?.direction === 'down' ? 'text-red-500' : 'text-slate-400'

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="text-3xl font-semibold text-slate-900 mt-1">{value}</p>
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs ${trendColor}`}>
              <TrendIcon size={12} />
              <span>{trend.label}</span>
            </div>
          )}
        </div>
        <div style={{ color: accentColor }} className="opacity-80">
          {icon}
        </div>
      </div>
    </div>
  )
}
