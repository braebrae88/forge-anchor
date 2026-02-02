import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import CollectionView from './components/CollectionView'

export default function App() {
  const [collections, setCollections] = useState([])
  const [selectedCollection, setSelectedCollection] = useState(null)

  const fetchCollections = async () => {
    try {
      const res = await fetch('/api/collections')
      const data = await res.json()
      setCollections(data)
    } catch (err) {
      console.error('Failed to fetch collections:', err)
    }
  }

  useEffect(() => { fetchCollections() }, [])

  const handleCreate = async (name, description) => {
    try {
      const res = await fetch('/api/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
      })
      const created = await res.json()
      setCollections(prev => [...prev, created])
      setSelectedCollection(created)
    } catch (err) {
      console.error('Failed to create collection:', err)
    }
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        collections={collections}
        selected={selectedCollection}
        onSelect={setSelectedCollection}
        onCreate={handleCreate}
      />
      <main className="flex-1 bg-white overflow-auto">
        {selectedCollection ? (
          <CollectionView collection={selectedCollection} />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <div className="text-6xl mb-4">⚓</div>
              <h2 className="text-2xl font-semibold mb-2">FORGE Anchor</h2>
              <p>Select or create a collection to get started</p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
