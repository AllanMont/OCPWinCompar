import { useState } from 'react'

const ACCESS_CODE = '0749'

export function AccessGate({ children }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [unlocked, setUnlocked] = useState(false)

  if (unlocked) {
    return children
  }

  function attemptUnlock(candidate) {
    const cleaned = candidate.trim()
    if (cleaned === ACCESS_CODE) {
      sessionStorage.setItem('page_unlocked', '1')
      setUnlocked(true)
      setError(false)
    } else {
      setCode('')
      setError(true)
    }
  }

  function handleChange(e) {
    const nextCode = e.target.value.replace(/\D/g, '').slice(0, 4)
    setCode(nextCode)
    setError(false)

    if (nextCode.length === 4) {
      attemptUnlock(nextCode)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    attemptUnlock(code)
  }

  return (
    <>
      <style>{`
        .gate-wrapper {
          min-height: 100svh;
          padding: 24px;
          display: grid;
          place-items: center;
          background: var(--bg, #f2f6f4);
          color: var(--text, #556860);
          box-sizing: border-box;
        }

        .gate-card {
          width: 100%;
          max-width: 380px;
          padding: 32px 28px;
          border-radius: 16px;
          background: var(--code-bg, #e5ece8);
          border: 1px solid var(--border, #d5e0db);
          box-shadow: var(--shadow, 0 10px 15px -3px rgba(24, 43, 36, 0.06));
          text-align: center;
          box-sizing: border-box;
        }

        .gate-pharmacy {
          margin: 0 0 4px;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--accent, #2b7a5e);
        }

        .gate-title {
          margin: 0 0 6px;
          font-size: 22px;
          font-weight: 600;
          color: var(--text-h, #182b24);
        }

        .gate-subtitle {
          margin: 0 0 22px;
          font-size: 14px;
          line-height: 1.45;
          color: var(--text, #556860);
        }

        .gate-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .gate-input {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid var(--border, #d5e0db);
          background: var(--bg, #f2f6f4);
          color: var(--text-h, #182b24);
          font-family: var(--mono, ui-monospace, Consolas, monospace);
          font-size: 22px;
          font-weight: 600;
          letter-spacing: 0.45em;
          text-align: center;
          box-sizing: border-box;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .gate-input:focus {
          border-color: var(--accent, #2b7a5e);
          box-shadow: 0 0 0 3px var(--accent-bg, rgba(43, 122, 94, 0.12));
        }

        .gate-input--error {
          border-color: #b84a4a;
          box-shadow: 0 0 0 3px rgba(184, 74, 74, 0.14);
        }

        .gate-error {
          margin: 12px 0 0;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 13.5px;
          color: #9e3434;
          background: rgba(184, 74, 74, 0.12);
          border: 1px solid rgba(184, 74, 74, 0.28);
        }

        @media (prefers-color-scheme: dark) {
          .gate-error {
            color: #f39b9b;
          }
        }
      `}</style>

      <div className="gate-wrapper">
        <div className="gate-card">
          <p className="gate-pharmacy">Pharmacie Aube Rouge</p>
          <h2 className="gate-title">Accès sécurisé</h2>
          <p className="gate-subtitle">
            Saisissez votre code à 4 chiffres pour ouvrir l’outil.
          </p>

          <form className="gate-form" onSubmit={handleSubmit}>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              value={code}
              onChange={handleChange}
              placeholder="••••"
              aria-label="Code d'accès à 4 chiffres"
              className={`gate-input ${error ? 'gate-input--error' : ''}`}
            />
          </form>

          {error && (
            <p className="gate-error" role="alert">
              Code incorrect. Réessayez.
            </p>
          )}
        </div>
      </div>
    </>
  )
}