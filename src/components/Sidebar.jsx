import { useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, CheckSquare, BookOpen, PlayCircle, Zap } from 'lucide-react'
import { AppContext } from '../context/AppContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/approvals', label: 'Approval Queue', icon: CheckSquare },
  { to: '/library', label: 'KB Library', icon: BookOpen },
  { to: '/simulate', label: 'Simulate', icon: PlayCircle },
]

export default function Sidebar() {
  const { pipeline, drafts } = useContext(AppContext)
  const activeJobCount = pipeline.activeJobs.length
  const pendingCount = drafts.filter(d => d.status === 'pending').length

  return (
    <aside className="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-bold text-slate-900 text-lg">KBFlow</span>
        </div>
        <p className="text-xs text-slate-400 mt-1 ml-10">Auto KB from tickets</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 relative
              ${isActive
                ? 'bg-blue-50 text-blue-600'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} />
                <span className="flex-1">{label}</span>
                {label === 'Approval Queue' && pendingCount > 0 && (
                  <span className="bg-blue-600 text-white text-xs font-semibold px-1.5 py-0.5 rounded-full min-w-5 text-center">
                    {pendingCount}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Active pipeline badge */}
      {activeJobCount > 0 && (
        <div className="px-4 py-3 border-t border-slate-100">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="font-medium">{activeJobCount} active</span>
            <span className="text-slate-400">pipeline{activeJobCount !== 1 ? 's' : ''}</span>
          </div>
        </div>
      )}
    </aside>
  )
}
