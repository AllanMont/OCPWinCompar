import { useState } from 'react'

const ACCESS_CODE = '0749'

export function AccessGate({ children }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  //const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem('page_unlocked') === '1',)
  const [unlocked, setUnlocked] = useState(false)

  if (unlocked) {
    return children
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (code.trim() === ACCESS_CODE) {
      sessionStorage.setItem('page_unlocked', '1')
      setUnlocked(true)
      setError(false)
    } else {
      setError(true)
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: '80px auto', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h2>Accès protégé</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={code}
          onChange={(e) => {
            setCode(e.target.value)
            setError(false)
          }}
          placeholder="Code d'accès"
          style={{ padding: '10px 12px', fontSize: 16, width: '100%', boxSizing: 'border-box' }}
        />
        <button
          type="submit"
          style={{ marginTop: 12, padding: '10px 16px', fontSize: 16, width: '100%', cursor: 'pointer' }}
        >
          Valider
        </button>
      </form>
      {error && <p style={{ color: 'crimson', marginTop: 10 }}>Code incorrect.</p>}
    </div>
  )
}