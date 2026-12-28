// Converts data/SKU_List.xlsx -> src/data/skus.json
// Run `npm run sku:build` after replacing the Excel file.
import * as XLSX from 'xlsx'
import fs from 'node:fs'

const wb = XLSX.read(fs.readFileSync('data/SKU_List.xlsx'))
const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' })
const header = rows.findIndex((r) => String(r[0]).trim().toUpperCase() === 'SKU')
if (header < 0) throw new Error('Header row with "SKU" not found')

const skus = rows
  .slice(header + 1)
  .filter((r) => r[0])
  .map((r) => ({
    sku: String(r[0]).trim(),
    description: String(r[1]).trim(),
    category: String(r[2]).trim(),
    store: String(r[3]).trim(),
    price: Number(r[4]),
  }))

fs.mkdirSync('src/data', { recursive: true })
fs.writeFileSync('src/data/skus.json', JSON.stringify(skus, null, 1))
console.log(`Wrote ${skus.length} SKUs`)
