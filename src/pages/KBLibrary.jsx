import { useContext, useState } from 'react'
import { AppContext } from '../context/AppContext'
import ArticleCard from '../components/ArticleCard'
import { BookOpen, Search, X } from 'lucide-react'

export default function KBLibrary() {
  const { published } = useContext(AppContext)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTag, setActiveTag] = useState(null)

  // Collect all unique tags
  const allTags = [...new Set(published.flatMap(a => a.tags))].sort()

  const filtered = published.filter(article => {
    const matchesSearch = !searchQuery ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      article.problem_summary.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTag = !activeTag || article.tags.includes(activeTag)
    return matchesSearch && matchesTag
  })

  return (
    <div className="page-enter">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">KB Library</h1>
        <p className="text-sm text-slate-500 mt-1">
          {published.length} article{published.length !== 1 ? 's' : ''} published · Searchable knowledge base
        </p>
      </div>

      {/* Search & filters */}
      <div className="mb-6 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search articles by title, tags, or content..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-9 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Tag filter pills */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-150
                  ${activeTag === tag
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'}`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Articles grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-16 text-center">
          <BookOpen size={48} className="mx-auto mb-4 text-slate-300" />
          {published.length === 0 ? (
            <>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">No articles yet</h3>
              <p className="text-sm text-slate-400">Approve drafts from the Approval Queue to publish articles here.</p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">No results</h3>
              <p className="text-sm text-slate-400">Try adjusting your search or clearing filters.</p>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {filtered.map(article => (
            <ArticleCard
              key={article.article_id}
              article={article}
              onClick={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  )
}
