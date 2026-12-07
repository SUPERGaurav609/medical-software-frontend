import bhujLogo from '../assets/images/bhuj-logo.png'

export function printSlipDocument({ slipTitle, subtitle, bodyHtml }) {
  const printWindow = window.open('', '_blank', 'width=820,height=880')
  if (!printWindow) {
    window.print()
    return
  }

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${slipTitle} - BHUJ ENTERPRISES</title>
        <style>
          @page { size: A4; margin: 18mm; }
          * { box-sizing: border-box; }
          body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #0b1315; margin: 0; padding: 28px; background: #fff; }
          .card { max-width: 680px; margin: 0 auto; border: 1px solid #dfeeea; border-radius: 16px; overflow: hidden; }
          .slip-title { text-align: center; font-size: 17px; font-weight: 700; padding: 14px 20px; border-bottom: 1px solid #e6f0ed; margin: 0; }
          .brand-bar { text-align: center; padding: 14px 20px; border-bottom: 1px solid #e6f0ed; }
          .brand-bar img { height: 52px; width: auto; object-fit: contain; display: block; margin: 0 auto; }
          .brand-sub { font-size: 13px; color: #4b5563; margin-top: 4px; font-weight: 500; }
          .body { padding: 20px 24px; font-size: 13.5px; }
          .kv-row { display: flex; padding: 5px 0; }
          .kv-label { width: 140px; font-weight: 700; color: #0b1315; flex-shrink: 0; }
          .kv-val { color: #1f2937; font-weight: 500; }
          .divider { border-top: 1px solid #e6f0ed; margin: 14px 0; }
          .footer-note { text-align: center; padding: 12px 20px; border-top: 1px solid #e6f0ed; font-size: 12.5px; color: #4b5563; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
          th { background: #eaf7f4; color: #0b1315; font-weight: 700; text-align: left; padding: 9px 12px; border: 1px solid #dfeeea; }
          td { padding: 9px 12px; border: 1px solid #dfeeea; color: #1f2937; }
          .badge { display: inline-block; padding: 4px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 700; }
          .badge-normal { background: #e3f7ef; color: #059669; }
          .badge-abnormal { background: #ffe4e6; color: #e11d48; }
          .sig-wrap { text-align: right; margin-top: 28px; }
          .sig-name { font-weight: 700; font-size: 13.5px; }
          .sig-role { font-size: 12px; color: #5c6d70; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1 class="slip-title">${slipTitle}</h1>
          <div class="brand-bar">
            <img src="${bhujLogo}" alt="BHUJ ENTERPRISES" />
            <div class="brand-sub">${subtitle}</div>
          </div>
          ${bodyHtml}
        </div>
      </body>
    </html>
  `)
  printWindow.document.close()
  printWindow.focus()
  printWindow.print()
}
