import { useState, useRef } from 'react'

export default function DocumentUpload({ collectionId, onUploadComplete }) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const fileRef = useRef()

  const upload = async (files) => {
    if (!files.length) return
    setUploading(true)
    setProgress(0)

    for (let i = 0; i < files.length; i++) {
      const form = new FormData()
      form.append('file', files[i])

      try {
        const xhr = new XMLHttpRequest()
        await new Promise((resolve, reject) => {
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
              const fileProgress = (i / files.length + (e.loaded / e.total) / files.length) * 100
              setProgress(Math.round(fileProgress))
            }
          }
          xhr.onload = () => xhr.status < 400 ? resolve() : reject(new Error('Upload failed'))
          xhr.onerror = () => reject(new Error('Upload failed'))
          xhr.open('POST', `/api/collections/${collectionId}/documents`)
          xhr.send(form)
        })
      } catch (err) {
        console.error('Upload error:', err)
      }
    }

    setUploading(false)
    setProgress(0)
    onUploadComplete()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    upload(Array.from(e.dataTransfer.files))
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          dragging ? 'border-accent bg-blue-50' : 'border-gray-300 hover:border-accent hover:bg-gray-50'
        }`}
      >
        <div className="text-4xl mb-2">📄</div>
        <p className="text-gray-600 font-medium">
          {uploading ? 'Uploading...' : 'Drop files here or click to upload'}
        </p>
        <p className="text-gray-400 text-sm mt-1">PDF, DOCX, TXT</p>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          onChange={(e) => upload(Array.from(e.target.files))}
          className="hidden"
        />
      </div>

      {uploading && (
        <div className="mt-3">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1 text-right">{progress}%</p>
        </div>
      )}
    </div>
  )
}
