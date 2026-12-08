import { useEffect, useRef, useState } from 'react'
import './App.css'
import { compareDocuments } from './compare.js'
import { extractPdfLines } from './extractPdfText.js'
import { AccessGate } from './AccessGate'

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

function formatDelta(delta) {
  if (delta > 0) return `+${delta}`
  return String(delta)
}

function DropZone({ title, hint, file, onFile, onClear }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')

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
    <section className={`drop-zone${dragOver ? ' is-over' : ''}${file ? ' has-file' : ''}`}>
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
            <p className="file-replace">Cliquez ou déposez un autre PDF pour le remplacer</p>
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
    </section>
  )
}

function Results({ status, result, error }) {
  if (!status) {
    return (
      <section className="results results-empty">
        <h2>Écarts de quantité</h2>
        <p>Déposez les deux PDF pour comparer la quantité livrée OCP et la qteR WinPharma.</p>
      </section>
    )
  }

  if (status === 'loading') {
    return (
      <section className="results">
        <h2>Écarts de quantité</h2>
        <p>Lecture des PDF…</p>
      </section>
    )
  }

  if (status === 'error') {
    return (
      <section className="results">
        <h2>Écarts de quantité</h2>
        <p className="error" role="alert">
          {error}
        </p>
      </section>
    )
  }

  return (
    <section className="results">
      <div className="results-head">
        <h2>Écarts de quantité</h2>
        <p className="summary">
          {result.ocpRowCount} lignes OCP, {result.winRowCount} lignes WinPharma,{' '}
          {result.diffs.length === 0
            ? 'aucun écart'
            : `${result.diffs.length} écart${result.diffs.length > 1 ? 's' : ''}`}
        </p>
      </div>
      {result.diffs.length === 0 ? (
        <p className="ok">Les quantités livrées correspondent aux qteR.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Produit</th>
                <th>Qté livrée OCP</th>
                <th>QteR WinPharma</th>
                <th>Écart</th>
              </tr>
            </thead>
            <tbody>
              {result.diffs.map((row) => (
                <tr key={row.code}>
                  <td className="code">{row.code}</td>
                  <td>
                    {row.name}
                    {!row.inOcp ? <span className="tag">Absent du bon OCP</span> : null}
                    {!row.inWin ? <span className="tag">Absent du récap WinPharma</span> : null}
                  </td>
                  <td className="num">{row.delivered}</td>
                  <td className="num">{row.received}</td>
                  <td className={`num delta ${row.delta > 0 ? 'up' : 'down'}`}>
                    {formatDelta(row.delta)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default function App() {
  const [files, setFiles] = useState({ ocp: null, winpharma: null })
  const [status, setStatus] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!files.ocp || !files.winpharma) {
      setStatus(null)
      setResult(null)
      setError('')
      return undefined
    }

    let cancelled = false
    setStatus('loading')
    setError('')

    async function run() {
      try {
        const [ocpBuffer, winBuffer] = await Promise.all([
          files.ocp.arrayBuffer(),
          files.winpharma.arrayBuffer(),
        ])
        const [ocpLines, winLines] = await Promise.all([
          extractPdfLines(new Uint8Array(ocpBuffer)),
          extractPdfLines(new Uint8Array(winBuffer)),
        ])
        const comparison = compareDocuments(ocpLines, winLines)
        if (cancelled) return
        if (comparison.ocpRowCount === 0 || comparison.winRowCount === 0) {
          setStatus('error')
          setResult(null)
          setError(
            comparison.ocpRowCount === 0
              ? 'Aucune ligne produit n’a été lue dans le bon OCP.'
              : 'Aucune ligne produit n’a été lue dans le récap WinPharma.',
          )
          return
        }
        setResult(comparison)
        setStatus('ready')
      } catch (cause) {
        if (cancelled) return
        setStatus('error')
        setResult(null)
        setError(cause instanceof Error ? cause.message : 'Lecture du PDF impossible.')
      }
    }

    run()
    return () => {
      cancelled = true
    }
  }, [files.ocp, files.winpharma])

  return (
<AccessGate>
    <main className="app">
      <header className="app-header">
        <p className="eyebrow">OCP / WinPharma</p>
        <h1>Comparaison des quantités</h1>
        <p className="lead">
          Le code à 13 chiffres relie les lignes. La quantité livrée du bon OCP est
          comparée à la qteR du récap WinPharma. Seuls les écarts sont affichés.
        </p>
      </header>
      <div className="columns">
        {SLOTS.map((slot) => (
          <DropZone
            key={slot.id}
            title={slot.title}
            hint={slot.hint}
            file={files[slot.id]}
            onFile={(file) => setFiles((current) => ({ ...current, [slot.id]: file }))}
            onClear={() => setFiles((current) => ({ ...current, [slot.id]: null }))}
          />
        ))}
      </div>
      <Results status={status} result={result} error={error} />
    </main>
</AccessGate>
  )
}
