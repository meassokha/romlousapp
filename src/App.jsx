import { useCallback, useMemo, useState } from 'react'
import logo from './assets/wing-logo.png'
import { L, OPT, INCOME_VERIF, TENORS, DEALERS, FIXED, LTP_BUCKETS } from './labels'
import { initialState, derived, validate, fmtMoney, SKU_BY_CODE } from './formState'
import { Field, Text, Area, Money, Choice, Checks, ReadOnly, SkuPicker } from './components/Fields'
import PrintForm from './components/PrintForm'
import ShareSheet from './components/ShareSheet'
import { renderPdf, pdfFileName } from './pdf'

const SECTIONS = [
  ['A', 'Loan Writer', 'ព័ត៌មានបុគ្គលិករៀបចំកម្ចី'],
  ['B', 'Applicant', 'ព័ត៌មានអ្នកស្នើសុំ'],
  ['C', 'Income', 'មុខរបរ និងចំណូល'],
  ['D', 'Shop / Dealer', 'ព័ត៌មានហាងដៃគូ'],
  ['E', 'Product & Loan', 'ផលិតផល និងកម្ចី'],
]
const TOTAL_REQUIRED = Object.keys(validate(initialState())).length

function Section({ id, title, km, children }) {
  return (
    <section className="card" id={`sec-${id}`}>
      <h2><span className="badge">{id}</span><span>{title}<small>{km}</small></span></h2>
      <div className="grid">{children}</div>
    </section>
  )
}

export default function App() {
  const [f, setF] = useState(initialState)
  const [showErr, setShowErr] = useState(false)
  const [busy, setBusy] = useState(false)
  const [snapshot, setSnapshot] = useState(null) // data being rendered to PDF
  const [result, setResult] = useState(null) // { blob, name }
  const [formKey, setFormKey] = useState(0)

  const set = useCallback((k, v) => setF((p) => {
    const n = { ...p, [k]: v }
    if (k === 'shopName' && p.sku && SKU_BY_CODE[p.sku]?.store !== v) n.sku = ''
    if (k === 'loan') n.loanTouched = true
    return n
  }), [])

  const d = useMemo(() => derived(f), [f])
  const errors = useMemo(() => validate(f), [f])
  const errCount = Object.keys(errors).length
  const pct = Math.max(0, Math.min(100, Math.round((1 - errCount / TOTAL_REQUIRED) * 100)))
  const E = (k) => (showErr ? errors[k] : undefined)
  const cur = f.currency === 'USD' ? '$' : '៛'

  const go = (id) => document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const generate = async () => {
    if (errCount) {
      setShowErr(true)
      requestAnimationFrame(() => {
        const first = document.querySelector('.has-error')
        first?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      })
      return
    }
    setBusy(true)
    setSnapshot({ f, d })
    try {
      // Wait for the off-screen print layout to mount and for fonts to load.
      await new Promise((r) => setTimeout(r, 50))
      await document.fonts.ready
      const blob = await renderPdf(document.getElementById('print-root'))
      setResult({ blob, name: pdfFileName(f) })
    } catch (err) {
      console.error(err)
      alert('Sorry, the PDF could not be generated. Please try again.')
    } finally {
      setSnapshot(null)
      setBusy(false)
    }
  }

  const reset = () => {
    if (!window.confirm('Clear all information and start again?')) return
    setF(initialState())
    setShowErr(false)
    setResult(null)
    setFormKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const P = { f, set }
  return (
    <div className="app">
      <header className="top">
        <div className="top-row">
          <img src={logo} alt="Wing Bank" height="30" />
          <div className="progress" aria-label={`${pct}% complete`}>
            <div className="bar"><i style={{ width: `${pct}%` }} /></div>
            <span>{pct}%</span>
          </div>
        </div>
        <nav className="chips">
          {SECTIONS.map(([id, t]) => (
            <button key={id} onClick={() => go(id)}><b>{id}</b> {t}</button>
          ))}
        </nav>
      </header>

      <main key={formKey}>
        <div className="hero">
          <h1>Product Leasing Loan Application</h1>
          <p className="km">ពាក្យស្នើសុំឥណទាន</p>
          <p>Fill in sections A–E. Parts F and G are printed on the PDF for signing and bank use.</p>
        </div>

        <section className="card">
          <div className="grid">
            <Field id="appDate" label={['Application Date', 'កាលបរិច្ឆេទ']} error={E('appDate')}><Text id="appDate" type="date" {...P} /></Field>
            <Field id="appRef" label={['Internal Application Reference', 'លេខយោងពាក្យស្នើសុំ']} optional><Text id="appRef" {...P} /></Field>
          </div>
        </section>

        <Section id="A" title="Loan Writer Information" km="ព័ត៌មានបុគ្គលិករៀបចំកម្ចី">
          <Field id="staffId" label={L.staffId} error={E('staffId')}><Text id="staffId" {...P} /></Field>
          <Field id="writerName" label={L.writerName} error={E('writerName')}><Text id="writerName" autoComplete="name" {...P} /></Field>
          <Field id="branch" label={L.branch} error={E('branch')}><Text id="branch" {...P} /></Field>
          <Field id="writerMobile" label={L.writerMobile} error={E('writerMobile')}><Text id="writerMobile" type="tel" {...P} /></Field>
          <Field id="writerDateTime" label={L.writerDateTime} error={E('writerDateTime')}><Text id="writerDateTime" type="datetime-local" {...P} /></Field>
        </Section>

        <Section id="B" title="Applicant KYC & Personal Information" km="ព័ត៌មានផ្ទាល់ខ្លួនរបស់អ្នកស្នើសុំ">
          <Field id="fullName" label={L.fullName} error={E('fullName')}><Text id="fullName" {...P} /></Field>
          <Field id="khmerName" label={L.khmerName} error={E('khmerName')}><Text id="khmerName" {...P} /></Field>
          <Field id="nationalId" label={L.nationalId} error={E('nationalId')}><Text id="nationalId" {...P} /></Field>
          <Field id="idExpiry" label={L.idExpiry} error={E('idExpiry')}><Text id="idExpiry" type="date" {...P} /></Field>
          <Field id="dob" label={L.dob} error={E('dob')}><Text id="dob" type="date" {...P} /></Field>
          <Field id="nationality" label={L.nationality} error={E('nationality')}><Text id="nationality" {...P} /></Field>
          <Field id="gender" label={L.gender} error={E('gender')}><Choice id="gender" options={OPT.gender} {...P} /></Field>
          <Field id="marital" label={L.marital} error={E('marital')}><Choice id="marital" options={OPT.marital} {...P} /></Field>
          <Field id="mobile" label={L.mobile} error={E('mobile')}><Text id="mobile" type="tel" {...P} /></Field>
          <Field id="altContact" label={L.altContact} optional><Text id="altContact" type="tel" {...P} /></Field>
          <Field id="currentAddress" label={L.currentAddress} error={E('currentAddress')} wide><Area id="currentAddress" {...P} /></Field>
          <Field id="birthAddress" label={L.birthAddress} error={E('birthAddress')} wide><Area id="birthAddress" {...P} /></Field>
          <Field id="residence" label={L.residence} error={E('residence')}><Choice id="residence" options={OPT.residence} {...P} /></Field>
          <Field id="yearsAtAddress" label={L.yearsAtAddress} error={E('yearsAtAddress')}><Text id="yearsAtAddress" inputMode="decimal" {...P} /></Field>
        </Section>

        <Section id="C" title="Occupation, Income & Financial Information" km="មុខរបរ ចំណូល និងព័ត៌មានហិរញ្ញវត្ថុ">
          <Field id="occupation" label={L.occupation} error={E('occupation') || E('occupationOther')} wide><Choice id="occupation" options={OPT.occupation} other="occupationOther" {...P} /></Field>
          <Field id="employer" label={L.employer} error={E('employer')}><Text id="employer" {...P} /></Field>
          <Field id="position" label={L.position} error={E('position')}><Text id="position" {...P} /></Field>
          <Field id="yearsEmployed" label={L.yearsEmployed} error={E('yearsEmployed')}><Text id="yearsEmployed" inputMode="decimal" {...P} /></Field>
          <Field id="employerContact" label={L.employerContact} error={E('employerContact')}><Text id="employerContact" type="tel" {...P} /></Field>
          <Field id="workAddress" label={L.workAddress} error={E('workAddress')} wide><Area id="workAddress" {...P} /></Field>
          <Field id="grossIncome" label={L.grossIncome} error={E('grossIncome')}><Money id="grossIncome" {...P} /></Field>
          <Field id="otherIncome" label={L.otherIncome} error={E('otherIncome')} hint="Enter 0 if none"><Money id="otherIncome" {...P} /></Field>
          <Field id="livingExpenses" label={L.livingExpenses} error={E('livingExpenses')}><Money id="livingExpenses" {...P} /></Field>
          <Field id="existingDebt" label={L.existingDebt} error={E('existingDebt')} hint="Enter 0 if none"><Money id="existingDebt" {...P} /></Field>
          <Field id="netDisposable" label={L.netDisposable} hint="Auto: income + other income − expenses − debt" wide>
            <ReadOnly strong>${fmtMoney(d.net)}</ReadOnly>
          </Field>
          <Field id="incomeVerification" label={L.incomeVerification} error={E('incomeVerification') || E('incomeVerificationOther')} wide>
            <Checks id="incomeVerification" options={INCOME_VERIF} other="incomeVerificationOther" {...P} />
          </Field>
        </Section>

        <Section id="D" title="Partner Shop / Dealer Details" km="ព័ត៌មានហាងដៃគូ / អ្នកចែកចាយ">
          <Field id="shopName" label={L.shopName} error={E('shopName')}>
            <select id="shopName" className="input" value={f.shopName} onChange={(e) => set('shopName', e.target.value)}>
              <option value="">Select shop / dealer…</option>
              {DEALERS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field id="dealerCode" label={L.dealerCode} error={E('dealerCode')}><Text id="dealerCode" {...P} /></Field>
          <Field id="shopContact" label={L.shopContact} error={E('shopContact')}><Text id="shopContact" {...P} /></Field>
          <Field id="shopPhone" label={L.shopPhone} error={E('shopPhone')}><Text id="shopPhone" type="tel" {...P} /></Field>
          <Field id="shopAddress" label={L.shopAddress} error={E('shopAddress')} wide><Area id="shopAddress" {...P} /></Field>
          <div className="fixed wide">
            <div><span>{L.bankName[0]}</span><b>{FIXED.bankName}</b></div>
            <div><span>{L.bankAccount[0]}</span><b>{FIXED.bankAccount}</b></div>
            <div><span>{L.bankHolder[0]}</span><b>{FIXED.bankHolder}</b></div>
          </div>
        </Section>

        <Section id="E" title="Product & Loan Request" km="ផលិតផល និងការស្នើសុំកម្ចី">
          <Field id="productCategory" label={L.productCategory} error={E('productCategory') || E('productCategoryOther')} wide>
            <Choice id="productCategory" options={OPT.productCategory} other="productCategoryOther" {...P} />
          </Field>
          <Field id="brandModel" label={L.brandModel} error={E('brandModel')}><Text id="brandModel" {...P} /></Field>
          <Field id="sku" label={L.sku} error={E('sku')} hint={f.shopName ? `Showing SKUs for ${f.shopName}` : 'Tip: choose the shop in Part D first'}>
            <SkuPicker id="sku" value={f.sku} store={f.shopName} onPick={(v) => set('sku', v)} />
          </Field>
          <Field id="description" label={L.description} wide><ReadOnly>{d.item?.description}</ReadOnly></Field>
          <Field id="skuCategory" label={L.skuCategory}><ReadOnly>{d.item?.category}</ReadOnly></Field>
          <Field id="serial" label={L.serial} optional><Text id="serial" {...P} /></Field>
          <Field id="quantity" label={L.quantity} error={E('quantity')}><Text id="quantity" inputMode="numeric" {...P} /></Field>
          <Field id="invoiceNo" label={L.invoiceNo} error={E('invoiceNo')}><Text id="invoiceNo" {...P} /></Field>

          <Field id="currency" label={['Currency', 'រូបិយប័ណ្ណ']}>
            <Choice id="currency" options={[['USD', 'ដុល្លារ'], ['KHR', 'រៀល']]} {...P} />
          </Field>
          <Field id="cashPrice" label={L.cashPrice} error={E('manualPrice')}
            hint={f.currency === 'USD' ? (d.item ? `Unit price $${fmtMoney(d.item.price)} × ${d.qty}` : 'Auto-filled from the selected SKU') : 'SKU prices are in USD — enter the KHR price'}>
            {f.currency === 'USD' ? <ReadOnly strong>{d.item ? `${cur}${fmtMoney(d.cashPrice)}` : ''}</ReadOnly>
              : <input id="manualPrice" className="input" inputMode="decimal" value={f.manualPrice} onChange={(e) => set('manualPrice', e.target.value.replace(/[^0-9.]/g, ''))} />}
          </Field>
          <Field id="downPayment" label={L.downPayment} error={E('downPayment')} hint="Enter 0 if none"><Money id="downPayment" {...P} /></Field>
          <Field id="loan" label={L.loan} error={E('loan')} hint={f.loanTouched ? undefined : 'Auto: cash price − down payment (editable)'}>
            <div className="money"><span>{cur}</span>
              <input id="loan" className="input" inputMode="decimal" placeholder="0.00"
                value={f.loanTouched ? f.loan : d.loan ? String(d.loan) : ''} onChange={(e) => set('loan', e.target.value.replace(/[^0-9.]/g, ''))} />
            </div>
          </Field>
          <Field id="interest" label={L.interest} error={E('interestOther')}>
            <Choice id="interest" options={['0.00', 'Other']} other="interestOther" {...P} />
          </Field>
          <Field id="fee" label={L.fee} error={E('feeOther')}>
            <Choice id="fee" options={['0.00', 'Other']} other="feeOther" {...P} />
          </Field>
          <Field id="tenor" label={L.tenor} error={E('tenor') || E('tenorOther')} wide>
            <Choice id="tenor" options={[...TENORS, 'Other']} other="tenorOther" {...P} />
          </Field>
          <Field id="paymentMode" label={L.paymentMode} error={E('paymentMode') || E('paymentModeOther')} wide>
            <Choice id="paymentMode" options={OPT.paymentMode} other="paymentModeOther" {...P} />
          </Field>
          <Field id="ltp" label={L.ltp} hint="Auto: loan ÷ cash price × 100"><ReadOnly strong>{d.ltp === null ? '' : `${d.ltp.toFixed(2)}%`}</ReadOnly></Field>
          <Field id="ltpSel" label={L.ltpSelection} hint="Auto-selected from the ratio">
            <div className="choices">{LTP_BUCKETS.map((b) => <span key={b} className={`pill static${d.bucket === b ? ' on' : ''}`}>{b}</span>)}</div>
          </Field>
          <div className="fixed wide"><div><span>{L.sector[0]}</span><b>{FIXED.sector}</b></div></div>
        </Section>

        <section className="card actions">
          {showErr && errCount > 0 && <p className="alert">Please complete the {errCount} highlighted field{errCount > 1 ? 's' : ''} above.</p>}
          <button className="btn primary" onClick={generate} disabled={busy}>{busy ? 'Generating PDF…' : 'Generate PDF'}</button>
          <button className="btn ghost" onClick={reset} disabled={busy}>Reset form</button>
        </section>
      </main>

      {snapshot && <PrintForm {...snapshot} />}
      {result && <ShareSheet {...result} onClose={() => setResult(null)} />}
    </div>
  )
}
