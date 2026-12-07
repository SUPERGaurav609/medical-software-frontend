import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

function QrCodeSvg({ value = 'OPD-001', size = 112 }) {
  const [dataUrl, setDataUrl] = useState('')

  useEffect(() => {
    let active = true
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0b1315',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url)
      })
      .catch(() => {
        if (active) setDataUrl('')
      })
    return () => {
      active = false
    }
  }, [value, size])

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-lg border border-[#e4efec] bg-white animate-pulse"
      />
    )
  }

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={`QR code for ${value}`}
      className="rounded-lg border border-[#e4efec] bg-white p-1"
    />
  )
}

export default QrCodeSvg
