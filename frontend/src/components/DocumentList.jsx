function formatSize(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1048576).toFixed(1) + ' MB'
}

function formatDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function DocumentList({ documents, onDelete }) {
  if (!documents.length) {
    return <p className="text-gray-400 text-sm text-center py-8">No documents yet. Upload some files above.</p>
  }

  return (
    <div className="border rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-500 text-left">
          <tr>
            <th className="px-4 py-3 font-medium">Filename</th>
            <th className="px-4 py-3 font-medium">Size</th>
            <th className="px-4 py-3 font-medium">Pages</th>
            <th className="px-4 py-3 font-medium">Chunks</th>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {documents.map(doc => (
            <tr key={doc.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-medium text-gray-900">{doc.filename}</td>
              <td className="px-4 py-3 text-gray-500">{formatSize(doc.size)}</td>
              <td className="px-4 py-3 text-gray-500">{doc.pages ?? '—'}</td>
              <td className="px-4 py-3 text-gray-500">{doc.chunks ?? '—'}</td>
              <td className="px-4 py-3 text-gray-500">{formatDate(doc.created_at)}</td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onDelete(doc.id)}
                  className="text-red-400 hover:text-red-600 text-xs font-medium"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
