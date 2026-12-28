import skus from './data/skus.json'
import { LTP_BUCKETS } from './labels'

export const SKU_BY_CODE = Object.fromEntries(skus.map((s) => [s.sku, s]))
export { skus }

const today = () => new Date().toISOString().slice(0, 10)

export const initialState = () => ({
  appDate: today(),
  appRef: '',
  // A
  staffId: '', writerName: '', branch: '', writerMobile: '', writerDateTime: '',
  // B
  fullName: '', khmerName: '', nationalId: '', idExpiry: '', dob: '', nationality: '',
  gender: '', marital: '', mobile: '', altContact: '', currentAddress: '', birthAddress: '',
  residence: '', yearsAtAddress: '',
  // C
  occupation: '', occupationOther: '', employer: '', position: '', yearsEmployed: '',
  workAddress: '', employerContact: '', grossIncome: '', otherIncome: '', livingExpenses: '',
  existingDebt: '', incomeVerification: [], incomeVerificationOther: '',
  // D
  shopName: '', dealerCode: '', shopContact: '', shopPhone: '', shopAddress: '',
  // E
  productCategory: '', productCategoryOther: '', brandModel: '', sku: '', serial: '',
  quantity: '1', invoiceNo: '', currency: 'USD', manualPrice: '', downPayment: '',
  loan: '', loanTouched: false,
  interest: '0.00', interestOther: '', tenor: '', tenorOther: '',
  fee: '0.00', feeOther: '', paymentMode: '', paymentModeOther: '',
})

const num = (v) => {
  const n = parseFloat(String(v).replace(/,/g, ''))
  return Number.isFinite(n) ? n : 0
}

export const fmtMoney = (n) =>
  Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ''

export function derived(f) {
  const item = SKU_BY_CODE[f.sku]
  const qty = Math.max(1, Math.floor(num(f.quantity)) || 1)
  const cashPrice = f.currency === 'USD' ? (item ? item.price * qty : 0) : num(f.manualPrice)
  const suggestedLoan = Math.max(0, cashPrice - num(f.downPayment))
  const loan = f.loanTouched ? num(f.loan) : suggestedLoan
  const ltp = cashPrice > 0 ? (loan / cashPrice) * 100 : null
  let bucket = ''
  if (ltp !== null) {
    bucket = ltp <= 50 ? LTP_BUCKETS[0] : ltp <= 70 ? LTP_BUCKETS[1] : ltp <= 80 ? LTP_BUCKETS[2] : ltp <= 90 ? LTP_BUCKETS[3] : ltp <= 100 ? LTP_BUCKETS[4] : ''
  }
  const net = num(f.grossIncome) + num(f.otherIncome) - num(f.livingExpenses) - num(f.existingDebt)
  return { item, qty, cashPrice, loan, ltp, bucket, net }
}

const req = (f, keys, errs, msg = 'Required') => keys.forEach((k) => { if (!String(f[k] ?? '').trim()) errs[k] = msg })

export function validate(f) {
  const e = {}
  const d = derived(f)
  req(f, ['appDate', 'staffId', 'writerName', 'branch', 'writerMobile', 'writerDateTime',
    'fullName', 'khmerName', 'nationalId', 'idExpiry', 'dob', 'nationality', 'gender', 'marital',
    'mobile', 'currentAddress', 'birthAddress', 'residence', 'yearsAtAddress',
    'occupation', 'employer', 'position', 'yearsEmployed', 'workAddress', 'employerContact',
    'grossIncome', 'otherIncome', 'livingExpenses', 'existingDebt',
    'shopName', 'dealerCode', 'shopContact', 'shopPhone', 'shopAddress',
    'productCategory', 'brandModel', 'sku', 'invoiceNo', 'downPayment', 'interest', 'tenor', 'fee', 'paymentMode'], e)
  if (f.occupation === 'Other') req(f, ['occupationOther'], e)
  if (!f.incomeVerification.length) e.incomeVerification = 'Select at least one'
  if (f.incomeVerification.includes('Other')) req(f, ['incomeVerificationOther'], e)
  if (f.productCategory === 'Other') req(f, ['productCategoryOther'], e)
  if (f.interest === 'Other') req(f, ['interestOther'], e)
  if (f.fee === 'Other') req(f, ['feeOther'], e)
  if (f.tenor === 'Other') req(f, ['tenorOther'], e)
  if (f.paymentMode === 'Other') req(f, ['paymentModeOther'], e)
  if (f.currency === 'KHR') req(f, ['manualPrice'], e)
  if (!(d.loan > 0)) e.loan = 'Enter the requested loan'
  if (d.cashPrice > 0 && d.loan > d.cashPrice) e.loan = 'Loan cannot exceed the cash price'
  if (num(f.quantity) < 1) e.quantity = 'Min 1'
  return e
}

export const toNum = num
