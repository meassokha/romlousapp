import { useEffect, useMemo, useRef, useState } from 'react'
import { skus, fmtMoney } from '../formState'

export function Field({ id, label, optional, error, hint, children, wide }) {
  return (
    <div className={`field${wide ? ' wide' : ''}${error ? ' has-error' : ''}`} data-field={id}>
      <label className="label" htmlFor={id}>
        <span className="en">{label[0]}{optional && <em> · optional</em>}</span>
        <span className="km">{label[1]}</span>
      </label>
      {children}
      {hint && !error && <div className="hint">{hint}</div>}
      {error && <div className="err" role="alert">{error}</div>}
    </div>
  )
}

export function Text({ id, f, set, type = 'text', ...rest }) {
  return <input id={id} className="input" type={type} value={f[id]} onChange={(e) => set(id, e.target.value)} {...rest} />
}

export function Area({ id, f, set }) {
  return <textarea id={id} className="input" rows={2} value={f[id]} onChange={(e) => set(id, e.target.value)} />
}

export function Money({ id, f, set }) {
  return (
    <div className="money">
      <span>$</span>
      <input id={id} className="input" inputMode="decimal" placeholder="0.00" value={f[id]}
        onChange={(e) => set(id, e.target.value.replace(/[^0-9.]/g, ''))} />
    </div>
  )
}

// Pill-style radio group. options: [[value, km]] or [value]; `other` adds a free-text box when value === 'Other'
export function Choice({ id, f, set, options, other }) {
  return (
    <div>
      <div className="choices" role="radiogroup" id={id}>
        {options.map((o) => {
          const [v, km] = Array.isArray(o) ? o : [o]
          return (
            <button type="button" key={v} role="radio" aria-checked={f[id] === v}
              className={`pill${f[id] === v ? ' on' : ''}`} onClick={() => set(id, v)}>
              <span>{v === 'Other' && other ? 'Other' : v}</span>{km && <small>{km}</small>}
            </button>
          )
        })}
      </div>
      {other && f[id] === 'Other' && (
        <input className="input other" placeholder="Please specify" value={f[other]} onChange={(e) => set(other, e.target.value)} />
      )}
    </div>
  )
}

export function Checks({ id, f, set, options, other }) {
  const toggle = (v) => set(id, f[id].includes(v) ? f[id].filter((x) => x !== v) : [...f[id], v])
  return (
    <div>
      <div className="choices" id={id}>
        {options.map(([v, km]) => (
          <button type="button" key={v} role="checkbox" aria-checked={f[id].includes(v)}
            className={`pill${f[id].includes(v) ? ' on' : ''}`} onClick={() => toggle(v)}>
            <span>{v}</span><small>{km}</small>
          </button>
        ))}
      </div>
      {other && f[id].includes('Other') && (
        <input className="input other" placeholder="Please specify" value={f[other]} onChange={(e) => set(other, e.target.value)} />
      )}
    </div>
  )
}

export function ReadOnly({ children, strong }) {
  return <div className={`readonly${strong ? ' strong' : ''}`}>{children || <span className="muted">—</span>}</div>
}

// Searchable SKU list, narrowed to the selected shop (the Excel file has a "Store" column).
export function SkuPicker({ id, value, store, onPick }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const box = useRef(null)

  useEffect(() => {
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return skus
      .filter((s) => !store || s.store === store)
      .filter((s) => !t || `${s.sku} ${s.description} ${s.category}`.toLowerCase().includes(t))
  }, [q, store])

  const picked = skus.find((s) => s.sku === value)
  return (
    <div className="sku" ref={box}>
      <input id={id} className="input" autoComplete="off" inputMode="search"
        placeholder={store ? `Search SKU in ${store}…` : 'Select a shop first, or search all SKUs…'}
        value={open ? q : picked ? picked.sku : q}
        onFocus={() => { setOpen(true); setQ('') }}
        onChange={(e) => { setQ(e.target.value); setOpen(true) }} />
      {open && (
        <ul className="sku-list">
          {list.slice(0, 60).map((s) => (
            <li key={s.sku}>
              <button type="button" onClick={() => { onPick(s.sku); setOpen(false); setQ('') }}>
                <b>{s.sku}</b>
                <span>{s.description}</span>
                <small>{s.category} · ${fmtMoney(s.price)}</small>
              </button>
            </li>
          ))}
          {!list.length && <li className="empty">No matching SKU</li>}
          {list.length > 60 && <li className="empty">Showing 60 of {list.length} — keep typing to narrow</li>}
        </ul>
      )}
    </div>
  )
}
