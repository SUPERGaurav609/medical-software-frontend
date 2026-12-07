import QRCode from 'qrcode'
import { printSlipDocument } from '../../utils/printDocument'
import { NavIcon } from '../common/DashboardIcons'
import QrCodeSvg from '../common/QrCodeSvg'
import SlipFrame from '../common/SlipFrame'

function OpdTokenModal({ appointment, onClose }) {
  const qrPayload = JSON.stringify({
    token: appointment.code,
    patient: appointment.patientName,
    doctor: appointment.doctorName,
    department: appointment.department,
    date: `${appointment.date}, ${appointment.time}`,
  })

  const handlePrint = async () => {
    let qrImgHtml
    try {
      const qrDataUrl = await QRCode.toDataURL(qrPayload, {
        width: 220,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: { dark: '#0b1315', light: '#ffffff' },
      })
      qrImgHtml = `<img src="${qrDataUrl}" alt="OPD Token QR" style="width:110px;height:110px;border:1px solid #dfeeea;border-radius:8px;padding:4px;" />`
    } catch {
      qrImgHtml = ''
    }

    printSlipDocument({
      slipTitle: 'OPD Token Slip',
      subtitle: 'Hospital',
      bodyHtml: `
        <div class="body" style="display:flex;align-items:center;justify-content:space-between;gap:20px;">
          <div style="flex:1;">
            <div class="kv-row"><span class="kv-label">Token No:</span><span class="kv-val" style="font-weight:700;">${appointment.code}</span></div>
            <div class="kv-row"><span class="kv-label">Patient Name:</span><span class="kv-val">${appointment.patientName}</span></div>
            <div class="kv-row"><span class="kv-label">Doctor:</span><span class="kv-val">${appointment.doctorName}</span></div>
            <div class="kv-row"><span class="kv-label">Department:</span><span class="kv-val">${appointment.department}</span></div>
            <div class="kv-row"><span class="kv-label">Date:</span><span class="kv-val">${appointment.date}, ${appointment.time}</span></div>
          </div>
          ${qrImgHtml ? `<div>${qrImgHtml}</div>` : ''}
        </div>
        <div class="footer-note">Thank you for choosing <strong>BHUJ ENTERPRISES</strong></div>
      `,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#dfeeea] bg-[#f8fcfa] p-5 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        <div className="flex items-center justify-end mb-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-white transition cursor-pointer"
          >
            <NavIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        <SlipFrame
          title="OPD Token Slip"
          subtitle="Hospital"
          footer={
            <>
              Thank you for choosing{' '}
              <span className="font-bold text-[#0b1315]">BHUJ ENTERPRISES</span>
            </>
          }
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-2 text-[13px] flex-1">
              <div className="flex">
                <span className="w-28 shrink-0 font-bold text-[#0b1315]">
                  Token No:
                </span>
                <span className="font-bold text-[#0b1315]">
                  {appointment.code}
                </span>
              </div>
              <div className="flex">
                <span className="w-28 shrink-0 font-bold text-[#0b1315]">
                  Patient Name:
                </span>
                <span className="text-[#1f2937]">{appointment.patientName}</span>
              </div>
              <div className="flex">
                <span className="w-28 shrink-0 font-bold text-[#0b1315]">
                  Doctor:
                </span>
                <span className="text-[#1f2937]">{appointment.doctorName}</span>
              </div>
              <div className="flex">
                <span className="w-28 shrink-0 font-bold text-[#0b1315]">
                  Department:
                </span>
                <span className="text-[#1f2937]">{appointment.department}</span>
              </div>
              <div className="flex">
                <span className="w-28 shrink-0 font-bold text-[#0b1315]">
                  Date:
                </span>
                <span className="text-[#1f2937]">
                  {appointment.date}, {appointment.time}
                </span>
              </div>
            </div>

            <div className="shrink-0 self-center">
              <QrCodeSvg value={qrPayload} size={112} />
            </div>
          </div>
        </SlipFrame>

        <div className="mt-4 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] transition cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] cursor-pointer"
          >
            Print OPD Token Slip
          </button>
        </div>
      </div>
    </div>
  )
}

export default OpdTokenModal
