import { useState, useEffect } from 'react'
import DocumentUpload from './DocumentUpload'
import DocumentList from './DocumentList'
import ChatInterface from './ChatInterface'

export default function CollectionView({ collection }) {
  const [documents, setDocuments] = useState([])
  const [activeTab, setActiveTab] = useState('documents')

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`/api/collections/${collection.id}/documents`)
      const data = await res.json()
      setDocuments(data)
    } catch (err) {
      console.error('Failed to fetch documents:', err)
    }
  }

  useEffect(() => {
    fetchDocuments()
    setActiveTab('documents')
  }, [collection.id])

  const handleDelete = async (docId) => {
    try {
      await fetch(`/api/documents/${docId}`, { method: 'DELETE' })
      setDocuments(prev => prev.filter(d => d.id !== docId))
    } catch (err) {
      console.error('Failed to delete document:', err)
    }
  }

  const tabs = [
    { id: 'documents', label: 'Documents' },
    { id: 'chat', label: 'Chat' },
  ]

  return (
    <div className="flex flex-col h-full">
      <div className="border-b px-6 pt-6 pb-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{collection.name}</h2>
            {collection.description && (
              <p className="text-gray-500 text-sm mt-1">{collection.description}</p>
            )}
          </div>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {documents.length} document{documents.length !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="flex gap-1">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                activeTab === t.id
                  ? 'bg-white text-accent border border-b-white -mb-px border-gray-200'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {activeTab === 'documents' ? (
          <div className="p-6 space-y-6">
            <DocumentUpload
              collectionId={collection.id}
              onUploadComplete={fetchDocuments}
            />
            <DocumentList documents={documents} onDelete={handleDelete} />
          </div>
        ) : (
          <ChatInterface collectionId={collection.id} />
        )}
      </div>
    </div>
  )
}
