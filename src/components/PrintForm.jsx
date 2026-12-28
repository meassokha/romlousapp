import logo from '../assets/wing-logo.png'
import { L, OPT, INCOME_VERIF, TENORS, LTP_BUCKETS, FIXED } from '../labels'
import { fmtMoney } from '../formState'

const dmy = (iso) => (iso ? iso.split('-').reverse().join('/') : '')
const dmyHm = (iso) => (iso ? `${dmy(iso.slice(0, 10))}  ${iso.slice(11, 16)}` : '')

const Box = ({ on, children }) => (
  <span className="cb">
    <i className={on ? 'on' : ''}>
      {on && <svg viewBox="0 0 10 10"><path d="M1.5 5.2 4 7.8 8.6 2" fill="none" stroke="#000" strokeWidth="1.6" /></svg>}
    </i>
    {children}
  </span>
)

const Lab = ({ k, rowSpan }) => (
  <td className="lab" rowSpan={rowSpan}>
    <div>{L[k][0]}/</div>
    <div className="km">{L[k][1]}</div>
  </td>
)
const Val = ({ children, colSpan, className }) => <td className={`val ${className || ''}`} colSpan={colSpan}>{children}</td>

const Head = ({ en, km }) => <h3>{en} <span className="km">{km}</span></h3>

// Radio-style option list: each option is [en, km]
function Opts({ options, value, otherText, blankOther }) {
  return (
    <>
      <div className="opts">
        {options.map(([en]) => (
          <Box key={en} on={value === en}>{en === 'Other' && value === 'Other' && otherText ? otherText : en === 'Other' && blankOther ? '__________' : en}</Box>
        ))}
      </div>
      <div className="opts km">
        {options.map(([, km]) => <Box key={km} on={false}>{km}</Box>)}
      </div>
    </>
  )
}

function Page({ children, logoOn = true }) {
  return (
    <div className="page">
      {logoOn && <img className="logo" src={logo} alt="" />}
      {children}
      <div className="foot">WING BANK • RETAIL CREDIT• Version 1</div>
    </div>
  )
}

export default function PrintForm({ f, d }) {
  const cur = f.currency
  const money = (v) => (v === '' ? '' : fmtMoney(parseFloat(v)))
  const iv = f.incomeVerification
  const interestTxt = f.interest === 'Other' ? `${f.interestOther}%` : '0.00%'
  const feeTxt = f.fee === 'Other' ? `${f.feeOther}%` : '0.00%'
  const priceStr = d.cashPrice ? fmtMoney(d.cashPrice) : ''

  return (
    <div id="print-root" aria-hidden="true">
      {/* ───────── PAGE 1 ───────── */}
      <Page>
        <h1>WING BANK |&nbsp; PRODUCT LEASING LOAN APPLICATION</h1>
        <h2 className="km">ពាក្យស្នើសុំឥណទាន</h2>
        <p className="sub">Appliances / Equipment •&nbsp; Electronics •&nbsp; Phone / Tablet / iPad</p>
        <p className="sub km">គ្រឿងប្រើប្រាស់ / ឧបករណ៍ • គ្រឿងអេឡិចត្រូនិក • ទូរស័ព្ទ / Tablet / iPad</p>
        <p className="ref">Partner Shop / Dealer Channel | Internal Application Reference: <b>{f.appRef}</b></p>
        <p className="ref km">ហាងដៃគូ / បណ្តាញអ្នកចែកចាយ | លេខយោងពាក្យស្នើសុំ</p>
        <p className="ref">Date/<span className="km">កាលបរិច្ឆេទ៖</span> <b>{dmy(f.appDate)}</b></p>

        <Head en="A. LOAN WRITER INFORMATION/" km="ព័ត៌មានបុគ្គលិក រៀបចំកម្ចី" />
        <table><colgroup><col className="c1" /><col className="c2" /><col className="c1" /><col className="c2" /></colgroup><tbody>
          <tr><Lab k="staffId" /><Val>{f.staffId}</Val><Lab k="writerName" /><Val>{f.writerName}</Val></tr>
          <tr><Lab k="branch" /><Val>{f.branch}</Val><Lab k="writerMobile" /><Val>{f.writerMobile}</Val></tr>
          <tr className="tall"><Lab k="signature" /><Val /><Lab k="writerDateTime" /><Val>{dmyHm(f.writerDateTime)}</Val></tr>
        </tbody></table>

        <Head en="B. APPLICANT KYC & PERSONAL INFORMATION" km="ព័ត៌មានផ្ទាល់ខ្លួនរបស់អ្នកស្នើសុំ" />
        <table><colgroup><col className="c1" /><col className="c2" /><col className="c1" /><col className="c2" /></colgroup><tbody>
          <tr><Lab k="fullName" /><Val>{f.fullName}</Val><Lab k="khmerName" /><Val className="khv">{f.khmerName}</Val></tr>
          <tr><Lab k="nationalId" /><Val>{f.nationalId}</Val><Lab k="idExpiry" /><Val>{dmy(f.idExpiry)}</Val></tr>
          <tr><Lab k="dob" /><Val>{dmy(f.dob)}</Val><Lab k="nationality" /><Val>{f.nationality}</Val></tr>
          <tr><Lab k="gender" /><Val><Opts options={OPT.gender} value={f.gender} /></Val><Lab k="marital" /><Val><Opts options={OPT.marital} value={f.marital} /></Val></tr>
          <tr><Lab k="mobile" /><Val>{f.mobile}</Val><Lab k="altContact" /><Val>{f.altContact}</Val></tr>
          <tr><Lab k="currentAddress" /><Val colSpan={3}>{f.currentAddress}</Val></tr>
          <tr><Lab k="birthAddress" /><Val colSpan={3}>{f.birthAddress}</Val></tr>
          <tr><Lab k="residence" /><Val><Opts options={OPT.residence} value={f.residence} /></Val><Lab k="yearsAtAddress" /><Val>{f.yearsAtAddress}</Val></tr>
        </tbody></table>

        <Head en="C. OCCUPATION, INCOME & FINANCIAL INFORMATION/" km="មុខរបរ, ចំណូល និង ព័ត៌មានហិរញ្ញវត្ថុ" />
        <table><colgroup><col className="c1" /><col className="c2" /><col className="c1" /><col className="c2" /></colgroup><tbody>
          <tr><Lab k="occupation" /><Val><Opts options={OPT.occupation} value={f.occupation} otherText={f.occupationOther} blankOther /></Val><Lab k="employer" /><Val>{f.employer}</Val></tr>
          <tr><Lab k="position" /><Val>{f.position}</Val><Lab k="yearsEmployed" /><Val>{f.yearsEmployed}</Val></tr>
          <tr><Lab k="workAddress" /><Val>{f.workAddress}</Val><Lab k="employerContact" /><Val>{f.employerContact}</Val></tr>
          <tr><Lab k="grossIncome" /><Val>{money(f.grossIncome)}</Val><Lab k="otherIncome" /><Val>{money(f.otherIncome)}</Val></tr>
          <tr><Lab k="livingExpenses" /><Val>{money(f.livingExpenses)}</Val><Lab k="existingDebt" /><Val>{money(f.existingDebt)}</Val></tr>
        </tbody></table>
      </Page>

      {/* ───────── PAGE 2 ───────── */}
      <Page>
        <table className="first"><colgroup><col className="c1" /><col className="c2" /><col className="c1" /><col className="c2" /></colgroup><tbody>
          <tr><Lab k="netDisposable" /><Val>{fmtMoney(d.net)}</Val><Lab k="incomeVerification" />
            <Val><div className="opts">{INCOME_VERIF.map(([en]) => <Box key={en} on={iv.includes(en)}>{en === 'Other' ? (iv.includes('Other') ? f.incomeVerificationOther : '__________') : en}</Box>)}</div>
              <div className="opts km">{INCOME_VERIF.map(([, km]) => <Box key={km} on={false}>{km}</Box>)}</div>
            </Val></tr>
        </tbody></table>

        <Head en="D. PARTNER SHOP / DEALER DETAILS/" km="ព័ត៌មានហាងដៃគូ / អ្នកចែកចាយ" />
        <table><colgroup><col className="c1" /><col className="c2" /><col className="c1" /><col className="c2" /></colgroup><tbody>
          <tr><Lab k="shopName" /><Val>{f.shopName}</Val><Lab k="dealerCode" /><Val>{f.dealerCode}</Val></tr>
          <tr><Lab k="shopContact" /><Val>{f.shopContact}</Val><Lab k="shopPhone" /><Val>{f.shopPhone}</Val></tr>
          <tr><Lab k="bankName" /><Val>{FIXED.bankName}</Val><Lab k="bankAccount" /><Val>{FIXED.bankAccount}</Val></tr>
          <tr><Lab k="bankHolder" /><Val>{FIXED.bankHolder}</Val><Lab k="shopAddress" /><Val>{f.shopAddress}</Val></tr>
        </tbody></table>

        <Head en="E. PRODUCT & LOAN REQUEST/" km="ផលិតផល និង ការស្នើសុំកម្ចី" />
        <table><colgroup><col className="c1" /><col className="c2" /><col className="c1" /><col className="c2" /></colgroup><tbody>
          <tr><Lab k="productCategory" /><Val className="pc">
            {OPT.productCategory.map(([en, km]) => (
              <div key={en} className="pcrow"><Box on={f.productCategory === en}>{en === 'Other' ? (f.productCategory === 'Other' ? f.productCategoryOther : '__________') : en}</Box><span className="km">{km}</span></div>
            ))}
          </Val><Lab k="brandModel" /><Val>{f.brandModel}</Val></tr>
          <tr><Lab k="sku" /><Val className="b">{f.sku}</Val><Lab k="description" /><Val>{d.item?.description}</Val></tr>
          <tr><Lab k="skuCategory" /><Val>{d.item?.category}</Val><Lab k="serial" /><Val>{f.serial}</Val></tr>
          <tr><Lab k="quantity" /><Val>{d.qty}</Val><Lab k="invoiceNo" /><Val>{f.invoiceNo}</Val></tr>
          <tr><td className="lab"><div>{L.cashPrice[0]}/</div><div className="km">{L.cashPrice[1]}</div><div className="cur"><Box on={cur === 'USD'}>USD <span className="km">ដុល្លារ</span></Box> <Box on={cur === 'KHR'}>KHR <span className="km">រៀល</span></Box></div></td>
            <Val>{priceStr}</Val><Lab k="downPayment" /><Val>{money(f.downPayment)}</Val></tr>
          <tr><td className="lab"><div>{L.loan[0]}/</div><div className="km">{L.loan[1]}</div><div className="cur"><Box on={cur === 'USD'}>USD <span className="km">ដុល្លារ</span></Box> <Box on={cur === 'KHR'}>KHR <span className="km">រៀល</span></Box></div></td>
            <Val>{d.loan ? fmtMoney(d.loan) : ''}</Val><Lab k="interest" />
            <Val><Box on={f.interest === '0.00'}>0.00%</Box> <Box on={f.interest === 'Other'}>{f.interest === 'Other' ? interestTxt : '__________'}</Box></Val></tr>
          <tr><Lab k="tenor" /><Val>
            {[...TENORS, 'Other'].map((t) => <Box key={t} on={f.tenor === t}>{t === 'Other' ? (f.tenor === 'Other' ? f.tenorOther : '________') : t}</Box>)}
          </Val><Lab k="fee" /><Val><Box on={f.fee === '0.00'}>0.00%</Box> <Box on={f.fee === 'Other'}>{f.fee === 'Other' ? feeTxt : '__________'}</Box></Val></tr>
          <tr><Lab k="ltp" /><Val>{d.ltp === null ? '' : d.ltp.toFixed(2)}</Val><Lab k="paymentMode" />
            <Val><div className="opts">{OPT.paymentMode.map(([en, km]) => <Box key={en} on={f.paymentMode === en}>{en === 'Other' ? (f.paymentMode === 'Other' ? f.paymentModeOther : 'Other') : en} <span className="km">{km}</span></Box>)}</div></Val></tr>
          <tr><Lab k="ltpSelection" /><Val>
            <div className="opts">{LTP_BUCKETS.map((b) => <Box key={b} on={d.bucket === b}>{b}</Box>)}</div></Val><Lab k="sector" /><Val>{FIXED.sector}</Val></tr>
        </tbody></table>
        <p className="note"><i>Calculation guidance: Loan-to-price (%) = requested loan ÷ product cash price × 100. Final eligibility, tenor and financing limits are subject to approved bank policy. /</i><span className="km">ការណែនាំអំពីការគណនា៖ សមាមាត្រឥណទានធៀបនឹងតម្លៃទំនិញ (%) = ចំនួនទឹកប្រាក់កម្ចីដែលបានស្នើសុំ ÷ តម្លៃទំនិញជាសាច់ប្រាក់ × 100។ លក្ខខណ្ឌសិទ្ធិទទួលបានឥណទាន រយៈពេលឥណទាន និងដែនកំណត់នៃការផ្តល់ហិរញ្ញប្បទានចុងក្រោយ គឺត្រូវអនុវត្តតាមគោលការណ៍ឥណទានរបស់ធនាគារដែលបានអនុម័តជាផ្លូវការ។</span></p>

        <Head en="F. CBC CREDIT CHECK CONSENT & APPLICANT DECLARATION/" km="ការយល់ព្រមលើការត្រួតពិនិត្យព័ត៌មានឥណទានជាមួយ CBC និងសេចក្តីប្រកាសរបស់អ្នកស្នើសុំឥណទាន" />
        <table><colgroup><col className="cf1" /><col className="cf2" /></colgroup><tbody>
          <tr><td className="lab"><div>CBC Consent/</div><div className="km">ការយល់ព្រមពិនិត្យ CBC</div></td>
            <Val className="consent"><p><Box on>I authorize Wing Bank to request, obtain and use my credit information from Credit Bureau Cambodia (CBC) for assessment and related lawful purposes.</Box></p>
              <p className="km"><Box on>ខ្ញុំអនុញ្ញាតឱ្យធនាគារ វីង ស្នើសុំទទួល និងប្រើប្រាស់ព័ត៌មានឥណទានរបស់ខ្ញុំពីក្រុមហ៊ុន ក្រេឌីត ប៊្យូរ៉ូ (ខេមបូឌា) (CBC) សម្រាប់ការវាយតម្លៃនិងគោលបំណងស្របច្បាប់ដែលពាក់ព័ន្ធ។</Box></p></Val></tr>
        </tbody></table>
      </Page>

      {/* ───────── PAGE 3 ───────── */}
      <Page>
        <table className="first"><colgroup><col className="cf1" /><col className="cf2" /></colgroup><tbody>
          <tr><td className="lab"><div>Applicant Declaration/</div><div className="km">សេចក្តីប្រកាសរបស់អ្នកស្នើសុំ</div></td>
            <Val className="consent"><p><Box on>I confirm the information and supporting documents I provide are true and complete. I understand approval is not guaranteed and the bank may verify my details.</Box></p>
              <p className="km"><Box on>ខ្ញុំបញ្ជាក់ថា ព័ត៌មាន និងឯកសារគាំទ្រដែលខ្ញុំផ្តល់ជូន គឺពិត និងពេញលេញ។ ខ្ញុំយល់ថា ការអនុម័តមិនត្រូវបានធានាទេ ហើយធនាគារអាចផ្ទៀងផ្ទាត់ព័ត៌មានរបស់ខ្ញុំ។</Box></p></Val></tr>
          <tr><td className="lab"><div>Product / Financing Acknowledgement/</div><div className="km">ការទទួលស្គាល់ផលិតផល / ហិរញ្ញប្បទាន</div></td>
            <Val className="consent"><p><Box on>I have reviewed the product description, cash price, down payment, requested financing amount and proposed repayment terms.</Box></p>
              <p className="km"><Box on>ខ្ញុំបានពិនិត្យការពិពណ៌នាផលិតផល តម្លៃសាច់ប្រាក់ ប្រាក់បង់មុន ចំនួនហិរញ្ញប្បទានស្នើសុំ និងលក្ខខណ្ឌសងប្រាក់ដែលបានស្នើ។</Box></p></Val></tr>
          <tr><td className="lab"><div>Disbursement/</div><div className="km">ការបញ្ចេញឥណទាន</div></td>
            <Val className="consent"><p><Box on>I have read, understood, and agreed to authorize the Bank to transfer.</Box></p>
              <p className="q">“The loan amount will be disbursed to the borrower’s account and subsequently transferred to the supplier’s bank account immediately upon disbursement.”</p>
              <p className="km"><Box on>ខ្ញុំបានអាន យល់ និងយល់ព្រមអនុញ្ញាតឱ្យធនាគារផ្ទេរប្រាក់។</Box></p>
              <p className="q km">«ចំនួនកម្ចីនឹងត្រូវបញ្ចេញទៅគណនីរបស់អ្នកខ្ចីហើយបន្ទាប់មកផ្ទេរទៅគណនីធនាគាររបស់អ្នកផ្គត់ផ្គង់ភ្លាមៗ នៅពេលបញ្ចេញកម្ចី។»</p></Val></tr>
        </tbody></table>
        <table className="gap"><colgroup><col className="c1" /><col className="c2" /><col className="c1" /><col className="c2" /></colgroup><tbody>
          <tr className="tall"><td className="lab"><div>Applicant Full Name/</div><div className="km">ឈ្មោះពេញអ្នកស្នើសុំ</div></td><Val /><td className="lab"><div>Applicant Signature / Thumbprint/</div><div className="km">ហត្ថលេខា / ស្នាមមេដៃ</div></td><Val /></tr>
          <tr className="tall"><td className="lab"><div>Consent / Signing Date/</div><div className="km">កាលបរិច្ឆេទយល់ព្រម / ចុះហត្ថលេខា</div></td><Val><span className="sl">/ &nbsp; &nbsp; &nbsp; &nbsp; /</span></Val><td className="lab"><div>Location of Signing/</div><div className="km">ទីកន្លែងចុះហត្ថលេខា/</div></td><Val /></tr>
        </tbody></table>

        <Head en="G. APPROVAL / DECISION/" km="ការអនុម័ត / សេចក្តីសម្រេច" />
        <table><colgroup><col className="c1" /><col className="c2" /><col className="c1" /><col className="c2" /></colgroup><tbody>
          <tr><td className="lab"><div><b>Decision/</b><b className="km">សេចក្តីសម្រេច</b></div></td>
            <Val><div className="dec"><Box on={false}><b>Approved</b> <span className="km">អនុម័ត</span></Box></div><div className="dec red"><Box on={false}><b>Rejected</b> <span className="km">បដិសេធ</span></Box></div></Val>
            <td className="lab"><div>Approved Amount/</div><div className="km">ចំនួនទឹកប្រាក់ដែលបានអនុម័ត</div><div className="cur"><Box on={false}>USD <span className="km">ដុល្លារ</span></Box> <Box on={false}>KHR <span className="km">រៀល</span></Box></div></td><Val /></tr>
          <tr><td className="lab"><div>Tenor (Months)/</div><div className="km">រយៈពេលឥណទាន (ខែ)</div></td><Val />
            <td className="lab"><div>Interest Rate%/</div><div className="km">អត្រាការប្រាក់ (%)</div></td><Val><Box on={false}>0.00%</Box> <Box on={false}>__________</Box></Val></tr>
          <tr><td className="lab"><div>Processing Fee %</div><div className="km">កម្រៃសេវារៀបចំឥណទាន (%)</div></td><Val><Box on={false}>0.00%</Box> <Box on={false}>__________</Box></Val>
            <td className="lab"><div>Payment mode/<span className="km">ការទូទាត់</span></div></td><Val><div className="opts"><Box on={false}>EMI</Box><Box on={false}>EMP</Box><Box on={false}>__________</Box></div><div className="opts km"><Box on={false}>បង់រំលស់ប្រចាំខែ (EMI)</Box><Box on={false}>បង់ប្រាក់ដើមប្រចាំខែ (EMP)</Box><Box on={false}>ផ្សេងៗ៖</Box></div></Val></tr>
          <tr><td className="lab"><div>Booking User Code / ID</div><div className="km">លេខកូដ /អត្តលេខអ្នកបញ្ចេញឥណទាន</div></td><Val />
            <td className="lab"><div>Booking User Full Name</div><div className="km">ឈ្មោះអ្នកបញ្ចេញឥណទាន</div></td><Val /></tr>
          <tr><td className="lab"><div>Approver Staff ID</div><div className="km">អត្តលេខអ្នកអនុម័ត</div></td><Val />
            <td className="lab"><div>Approver Full name</div><div className="km">ឈ្មោះអ្នកអនុម័ត</div></td><Val /></tr>
          <tr className="tall"><td className="lab"><div>Approver Signature</div><div className="km">ហត្ថលេខាអ្នកអនុម័ត</div></td><Val />
            <td className="lab"><div>Decision Date / Time</div><div className="km">កាលបរិច្ឆេទ/ម៉ោងអនុម័ត</div></td><Val /></tr>
        </tbody></table>
      </Page>
    </div>
  )
}
