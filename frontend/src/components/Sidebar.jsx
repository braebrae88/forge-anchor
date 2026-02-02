import { useState } from 'react'

export default function Sidebar({ collections, selected, onSelect, onCreate }) {
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onCreate(name.trim(), description.trim())
    setName('')
    setDescription('')
    setShowForm(false)
  }

  return (
    <aside className="dark-sidebar w-64 flex-shrink-0 flex flex-col" style={{ backgroundColor: '#1a1a2e' }}>
      <div className="p-5 border-b border-white/10">
        <h1 className="text-white text-xl font-bold">FORGE Anchor ⚓</h1>
        <p className="text-gray-400 text-xs mt-1">Document Intelligence</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {collections.map(c => (
          <button
            key={c.id}
            onClick={() => onSelect(c)}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
              selected?.id === c.id
                ? 'bg-accent text-white'
                : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            <div className="font-medium truncate">{c.name}</div>
            {c.description && (
              <div className="text-xs opacity-60 truncate mt-0.5">{c.description}</div>
            )}
          </button>
        ))}
      </div>

      <div className="p-3 border-t border-white/10">
        {showForm ? (
          <form onSubmit={handleSubmit} className="space-y-2">
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Collection name"
              className="w-full px-3 py-2 rounded bg-white/10 text-white text-sm placeholder-gray-400 outline-none focus:ring-1 focus:ring-accent"
            />
            <input
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Description (optional)"
              className="w-full px-3 py-2 rounded bg-white/10 text-white text-sm placeholder-gray-400 outline-none focus:ring-1 focus:ring-accent"
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-accent text-white text-sm py-1.5 rounded hover:bg-blue-700">
                Create
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-white/10 text-gray-300 text-sm py-1.5 rounded hover:bg-white/20">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="w-full py-2.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            + New Collection
          </button>
        )}
      </div>
    </aside>
  )
}
