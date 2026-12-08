import { useEffect, useRef, useState } from 'react'
import './App.css'

const SLOTS = [
  {
    id: 'ocp',
    title: 'Bon de livraisons OCP fusionnés',
    hint: 'PDF des bons de livraison OCP',
  },
  {
    id: 'winpharma',
    title: 'Récap réception WinPharma',
    hint: 'PDF du récapitulatif de réception WinPharma',
  },
]

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

function isPdf(file) {
  return (
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  )
}

function DropZone({ title, hint, file, onFile, onClear }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')

  useEffect(() => {
    if (!file) {
      setPreviewUrl('')
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function accept(candidate) {
    if (!candidate) return
    if (!isPdf(candidate)) {
      setError('Seuls les fichiers PDF sont acceptés.')
      return
    }
    setError('')
    onFile(candidate)
  }

  function openPicker() {
    inputRef.current?.click()
  }

  return (
    <section
      className={`drop-zone${dragOver ? ' is-over' : ''}${file ? ' has-file' : ''}`}
    >
      <h2>{title}</h2>
      <div
        className="drop-target"
        role="button"
        tabIndex={0}
        aria-label={`Déposer le PDF : ${title}`}
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openPicker()
          }
        }}
        onDragEnter={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setDragOver(false)
          }
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragOver(false)
          accept(event.dataTransfer.files?.[0])
        }}
      >
        {file ? (
          <div className="file-card">
            <p className="file-name">{file.name}</p>
            <p className="file-meta">{formatSize(file.size)}</p>
            <p className="file-replace">
              Cliquez ou déposez un autre PDF pour le remplacer
            </p>
          </div>
        ) : (
          <div className="empty">
            <span className="badge" aria-hidden="true">
              PDF
            </span>
            <p className="hint">{hint}</p>
            <p className="sub">Glissez-déposez un fichier, ou cliquez pour parcourir</p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          hidden
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => {
            accept(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </div>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      {file ? (
        <div className="zone-footer">
          <button
            type="button"
            className="clear"
            onClick={() => {
              setError('')
              onClear()
            }}
          >
            Retirer le PDF
          </button>
        </div>
      ) : null}
      {previewUrl ? (
        <iframe className="preview" title={`Aperçu : ${title}`} src={previewUrl} />
      ) : null}
    </section>
  )
}

export default function App() {
  const [files, setFiles] = useState({ ocp: null, winpharma: null })

  return (
    <main className="app">
      <header className="app-header">
        <p className="eyebrow">OCP / WinPharma</p>
        <h1>Dépôt des documents</h1>
        <p className="lead">
          Déposez le bon de livraison à gauche et le récapitulatif de réception à
          droite.
        </p>
      </header>
      <div className="columns">
        {SLOTS.map((slot) => (
          <DropZone
            key={slot.id}
            title={slot.title}
            hint={slot.hint}
            file={files[slot.id]}
            onFile={(file) =>
              setFiles((current) => ({ ...current, [slot.id]: file }))
            }
            onClear={() =>
              setFiles((current) => ({ ...current, [slot.id]: null }))
            }
          />
        ))}
      </div>
    </main>
  )
}
