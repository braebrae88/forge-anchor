import { useState } from 'react'

export default function CitationCard({ citation, index }) {
  const [expanded, setExpanded] = useState(false)
  const score = citation.score != null ? Math.round(citation.score * 100) : null

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 cursor-pointer hover:bg-blue-100 transition-colors text-xs"
    >
      <div className="flex items-center justify-between">
        <span className="font-medium text-gray-700">
          [{index}] {citation.filename || 'Source'}
          {citation.page != null && <span className="text-gray-400 ml-1">p.{citation.page}</span>}
        </span>
        <div className="flex items-center gap-2">
          {score != null && (
            <span className="text-accent font-medium">{score}%</span>
          )}
          <span className="text-gray-400">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {!expanded && citation.text && (
        <p className="text-gray-500 mt-1 line-clamp-2">{citation.text}</p>
      )}
      {expanded && citation.text && (
        <p className="text-gray-600 mt-1 whitespace-pre-wrap">{citation.text}</p>
      )}
    </div>
  )
}
