import { useEffect, useMemo, useState } from 'react'

const TEXT = 'Wing Bank – Product Leasing Loan Application'

export default function ShareSheet({ blob, name, onClose }) {
  const url = useMemo(() => URL.createObjectURL(blob), [blob])
  const file = useMemo(() => new File([blob], name, { type: 'application/pdf' }), [blob, name])
  const [msg, setMsg] = useState('')
  const canNative = typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  useEffect(() => () => URL.revokeObjectURL(url), [url])

  const download = () => {
    const a = document.createElement('a')
    a.href = url; a.download = name
    document.body.appendChild(a); a.click(); a.remove()
  }
  const nativeShare = async () => {
    try { await navigator.share({ files: [file], title: TEXT, text: TEXT }); return true }
    catch (e) { return e?.name === 'AbortError' } // user closed the sheet: not an error
  }
  // Native share sheets can send the real file to Telegram etc. Browsers without it fall back to
  // saving the PDF and opening the app, where the file can be attached.
  const viaApp = async (link, label) => {
    if (canNative && (await nativeShare())) return
    download()
    window.open(link, '_blank', 'noopener')
    setMsg(`PDF saved to your device. Attach it in ${label}.`)
  }
  const KB = (blob.size / 1024).toFixed(0)

  return (
    <div className="sheet-wrap" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <div className="grab" />
        <div className="done"><span>✓</span><div><h3>PDF is ready</h3><p>{name} · {KB} KB</p></div></div>

        <h4>Share this file</h4>
        <div className="share-grid">
          <button onClick={() => viaApp(`https://t.me/share/url?url=${encodeURIComponent(location.origin)}&text=${encodeURIComponent(TEXT)}`, 'Telegram')}>
            <i style={{ background: '#229ED9' }}>✈</i>Telegram
          </button>
          <button onClick={() => viaApp(`https://wa.me/?text=${encodeURIComponent(TEXT)}`, 'WhatsApp')}>
            <i style={{ background: '#25D366' }}>✆</i>WhatsApp
          </button>
          <button onClick={() => viaApp(`mailto:?subject=${encodeURIComponent(TEXT)}&body=${encodeURIComponent('Please find the application attached.')}`, 'your email')}>
            <i style={{ background: '#0077FF' }}>✉</i>Email
          </button>
          {canNative && <button onClick={nativeShare}><i style={{ background: '#041628' }}>⇪</i>More…</button>}
        </div>

        <div className="sheet-actions">
          <button className="btn primary" onClick={download}>Download PDF</button>
          <a className="btn ghost" href={url} target="_blank" rel="noreferrer">Open / Print</a>
        </div>
        {msg && <p className="toast">{msg}</p>}
        <button className="btn link" onClick={onClose}>Close</button>
      </div>
    </div>
  )
}
