'use client'
import { useRef, useState, DragEvent } from 'react'
import { useRouter } from 'next/navigation'
import { parseUploadedFiles } from '@/app/actions/xml'
import { useDashboard } from '@/app/dashboard/context'

export function UploadZone() {
  const { setItems } = useDashboard()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [pending, setPending] = useState(false)
  const [errors, setErrors] = useState<{ filename: string; message: string }[]>([])
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])

  function onFileChange(files: FileList | null) {
    if (!files) return
    setSelectedFiles(Array.from(files).filter((f) => f.name.endsWith('.xml')))
    setErrors([])
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault()
    setDragging(true)
  }

  function onDragLeave() {
    setDragging(false)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    onFileChange(e.dataTransfer.files)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedFiles.length) return
    setPending(true)
    setErrors([])

    const formData = new FormData()
    for (const file of selectedFiles) formData.append('files', file)

    try {
      const result = await parseUploadedFiles(formData)
      setItems(result.items)
      if (result.errors.length) setErrors(result.errors)
      if (result.items.length > 0) router.push('/dashboard/table')
    } catch (err) {
      setErrors([{ filename: 'unknown', message: String(err) }])
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold text-gray-800 mb-4">Upload XML Invoices</h1>
      <form onSubmit={handleSubmit}>
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-colors ${
            dragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-gray-50'
          }`}
        >
          <p className="text-4xl mb-3">📂</p>
          <p className="font-medium text-gray-700">Drop XML files here or click to browse</p>
          <p className="text-sm text-gray-400 mt-1">Only .xml FEL invoice files are accepted</p>
          <input
            ref={inputRef}
            type="file"
            accept=".xml"
            multiple
            className="hidden"
            onChange={(e) => onFileChange(e.target.files)}
          />
        </div>

        {selectedFiles.length > 0 && (
          <ul className="mt-4 space-y-1">
            {selectedFiles.map((f) => (
              <li key={f.name} className="text-sm text-gray-600 flex items-center gap-2">
                <span className="text-green-500">✓</span> {f.name}
              </li>
            ))}
          </ul>
        )}

        {selectedFiles.length > 0 && (
          <button
            type="submit"
            disabled={pending}
            className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {pending
              ? `Processing ${selectedFiles.length} file(s)…`
              : `Process ${selectedFiles.length} file(s)`}
          </button>
        )}
      </form>

      {errors.length > 0 && (
        <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-4">
          <p className="text-sm font-medium text-red-700 mb-2">Some files could not be parsed:</p>
          <ul className="space-y-1">
            {errors.map((e) => (
              <li key={e.filename} className="text-sm text-red-600">
                <span className="font-mono">{e.filename}</span>: {e.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
