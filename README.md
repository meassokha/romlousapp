# Romlous – Wing Bank Product Leasing Loan Application

Mobile-friendly React (Vite) web app that fills in the Wing Bank *Product Leasing Loan Application* (Parts A–E),
generates a print-ready A4 PDF that mirrors the paper form (Parts F & G included, unfilled), and lets the user share it.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## SKU list
`data/SKU_List.xlsx` is converted to `src/data/skus.json` (SKU, Product, Category, Store, Price).
After replacing the Excel file run `npm run sku:build`.
The SKU picker is filtered by the selected shop (the Excel *Store* column: KM Center / Sunsimexco).

## Notes
- PDF pages are rendered from an off-screen HTML layout so Khmer text shapes correctly (fonts are bundled, works offline).
- Sharing uses the device's native share sheet (Telegram, WhatsApp, …) when the browser supports file sharing;
  otherwise the PDF is downloaded and the chosen app is opened so the file can be attached.
