import { ExternalLink } from 'lucide-react'
import { formatDate } from '../utils/format'
import ConfidenceBadge from './ConfidenceBadge'

export default function ArticleCard({ article, onClick }) {
  return (
    <div
      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 cursor-pointer"
      onClick={() => onClick(article.article_id)}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-base font-semibold text-slate-900 leading-snug">{article.title}</h3>
        <ConfidenceBadge level={article.confidence} />
      </div>
      <p className="text-sm text-slate-500 mb-3 line-clamp-2">{article.problem_summary}</p>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {article.tags.slice(0, 4).map(tag => (
          <span key={tag} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
            {tag}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Resolved by {article.resolver_name} · Ticket {article.ticket_id} · {formatDate(article.published_at)}</span>
        <a
          href={article.kb_url}
          onClick={e => e.stopPropagation()}
          className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
          target="_blank"
          rel="noreferrer"
        >
          View Article <ExternalLink size={11} />
        </a>
      </div>
    </div>
  )
}
