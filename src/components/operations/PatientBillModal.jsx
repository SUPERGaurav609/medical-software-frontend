import { useCallback, useEffect, useState } from 'react'
import { collectFeePayment, fetchPatientBill } from '../../api/hospitalAdminApi'
import { fetchPatients } from '../../api/patientApi'
import { printSlipDocument } from '../../utils/printDocument'
import { NavIcon } from '../common/DashboardIcons'
import { PatientSelect } from './PatientSelect'

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function formatInr(amount) {
  return INR.format(Number(amount || 0))
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function PatientBillModal({
  initialPatient = null,
  hospitalId = 'all',
  canCollect = false,
  onClose,
  onUpdated,
}) {
  const [patients, setPatients] = useState([])
  const [selectedName, setSelectedName] = useState(initialPatient?.name || '')
  const [bill, setBill] = useState(null)
  const [loading, setLoading] = useState(() =>
    Boolean(initialPatient?.name || initialPatient?.id),
  )
  const [error, setError] = useState('')
  const [collectingId, setCollectingId] = useState('')

  useEffect(() => {
    if (initialPatient?.name) return
    fetchPatients()
      .then((res) => setPatients(res.patients || []))
      .catch(() => {})
  }, [initialPatient])

  const loadBill = useCallback(
    async (nameToLoad, patId = '') => {
      if (!nameToLoad && !patId) return
      setLoading(true)
      setError('')
      try {
        const res = await fetchPatientBill({
          patientName: nameToLoad,
          patientId: patId,
          hospitalId,
        })
        setBill(res)
      } catch (err) {
        setError(err.message || 'Failed to load patient bill.')
      } finally {
        setLoading(false)
      }
    },
    [hospitalId],
  )

  useEffect(() => {
    if (!initialPatient?.name && !initialPatient?.id) return
    let active = true
    fetchPatientBill({
      patientName: initialPatient.name || '',
      patientId: initialPatient.id || '',
      hospitalId,
    })
      .then((res) => {
        if (!active) return
        setBill(res)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load patient bill.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [initialPatient, hospitalId])

  const handleMarkPaid = async (item) => {
    setCollectingId(item.id)
    setError('')
    try {
      await collectFeePayment({
        source: item.source,
        sourceId: item.sourceId,
        amount: item.amount,
        paymentMode: item.paymentMode || 'Cash',
        paymentStatus: 'Paid',
      })
      await loadBill(bill?.patient?.name || selectedName, bill?.patient?.id || '')
      onUpdated?.()
    } catch (err) {
      setError(err.message || 'Failed to update payment.')
    } finally {
      setCollectingId('')
    }
  }

  const handlePrintBill = () => {
    if (!bill) return
    const p = bill.patient || {}
    const s = bill.summary || {}
    const rowsHtml = (bill.items || [])
      .map(
        (item, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>${escapeHtml(item.code)}</td>
            <td>${escapeHtml(item.date)}</td>
            <td>${escapeHtml(item.category)}</td>
            <td>${escapeHtml(item.title)}${item.doctorName ? `<br/><small style="color:#5c6d70">Dr: ${escapeHtml(item.doctorName)}</small>` : ''}</td>
            <td>${escapeHtml(item.paymentMode)}</td>
            <td>${escapeHtml(item.paymentStatus)}</td>
            <td style="text-align:right;font-weight:700;">${escapeHtml(formatInr(item.amount))}</td>
          </tr>
        `,
      )
      .join('')

    printSlipDocument({
      slipTitle: 'Patient Consolidated Bill / Invoice',
      subtitle: p.uhid ? `Patient UHID: ${escapeHtml(p.uhid)}` : 'Hospital Billing Invoice',
      bodyHtml: `
        <div class="body">
          <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;">
            <div>
              <div class="kv-row"><span class="kv-label">Patient Name:</span><span class="kv-val">${escapeHtml(p.name)}</span></div>
              <div class="kv-row"><span class="kv-label">UHID:</span><span class="kv-val">${escapeHtml(p.uhid || '—')}</span></div>
              <div class="kv-row"><span class="kv-label">Phone:</span><span class="kv-val">${escapeHtml(p.phone || '—')}</span></div>
            </div>
            <div>
              <div class="kv-row"><span class="kv-label">Bill Date:</span><span class="kv-val">${new Date().toISOString().slice(0, 10)}</span></div>
              <div class="kv-row"><span class="kv-label">Total Items:</span><span class="kv-val">${s.itemsCount || 0}</span></div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Code</th>
                <th>Date</th>
                <th>Type</th>
                <th>Particulars</th>
                <th>Mode</th>
                <th>Status</th>
                <th style="text-align:right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || '<tr><td colspan="8" style="text-align:center;">No billing items found</td></tr>'}
            </tbody>
          </table>

          <div class="divider"></div>
          <div style="max-width:280px;margin-left:auto;">
            <div class="kv-row" style="justify-content:space-between;"><span class="kv-label">Total Billed:</span><span class="kv-val" style="font-weight:700;">${escapeHtml(formatInr(s.totalBilled))}</span></div>
            <div class="kv-row" style="justify-content:space-between;"><span class="kv-label">Amount Paid:</span><span class="kv-val" style="color:#059669;font-weight:700;">${escapeHtml(formatInr(s.paidAmount))}</span></div>
            <div class="kv-row" style="justify-content:space-between;"><span class="kv-label">Pending Due:</span><span class="kv-val" style="color:#b45309;font-weight:700;">${escapeHtml(formatInr(s.pendingAmount))}</span></div>
          </div>
        </div>
        <div class="footer-note">Thank you for choosing <strong>BHUJ ENTERPRISES</strong></div>
      `,
    })
  }

  const p = bill?.patient
  const s = bill?.summary

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        <div className="flex items-center justify-between pb-4 border-b border-[#eef5f3]">
          <div>
            <h2 className="text-[18px] font-bold text-[#0b1315]">
              Patient Bill &amp; Invoice Summary
            </h2>
            <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
              OPD consultations, Lab tests, aur extra charges ka total bill.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-[#f0f7f5] cursor-pointer"
          >
            <NavIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        {!initialPatient && (
          <div className="mt-4">
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1.5">
              Select Patient to Generate Bill
            </label>
            <PatientSelect
              value={selectedName}
              patients={patients}
              onChange={(nameVal) => {
                setSelectedName(nameVal)
                const matched = patients.find((x) => x.name === nameVal)
                if (nameVal) loadBill(nameVal, matched?.id || '')
                else setBill(null)
              }}
              placeholder="Enter patient name..."
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2.5 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              required={false}
            />
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-[13.5px] text-[#5c6d70]">
            Calculating patient bill...
          </div>
        ) : !bill ? (
          <div className="py-10 text-center text-[13px] text-[#5c6d70]">
            Upar dropdown se koi patient select karein unka poora bill dekhne ke liye.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Patient Info & 3 Totals */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[#e3efec] bg-[#f8fcfa] p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#5c6d70]">
                  Patient
                </p>
                <p className="mt-1 text-[14px] font-bold text-[#0b1315] truncate">
                  {p?.name}
                </p>
                <p className="text-[11.5px] text-[#0f766e] font-semibold">
                  {p?.uhid || 'Walk-in'} {p?.phone ? `· ${p.phone}` : ''}
                </p>
              </div>
              <div className="rounded-xl border border-[#e3efec] bg-white p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#5c6d70]">
                  Total Bill
                </p>
                <p className="mt-1 text-[20px] font-extrabold text-[#0b1315]">
                  {formatInr(s?.totalBilled)}
                </p>
                <p className="text-[11px] text-[#5c6d70]">
                  {s?.itemsCount || 0} charges
                </p>
              </div>
              <div className="rounded-xl border border-[#b6ead6] bg-[#e3f7ef] p-3.5">
                <p className="text-[11px] font-bold uppercase text-[#047857]">
                  Paid Amount
                </p>
                <p className="mt-1 text-[20px] font-extrabold text-[#059669]">
                  {formatInr(s?.paidAmount)}
                </p>
                <p className="text-[11px] text-[#047857]">Collected</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                <p className="text-[11px] font-bold uppercase text-amber-800">
                  Pending Due
                </p>
                <p className="mt-1 text-[20px] font-extrabold text-amber-700">
                  {formatInr(s?.pendingAmount)}
                </p>
                <p className="text-[11px] text-amber-700">Balance</p>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
              <table className="w-full min-w-[640px] text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[11.5px] font-semibold text-[#2c3e3d]">
                    <th className="py-2.5 pl-3.5 pr-2">Code</th>
                    <th className="py-2.5 px-2">Date</th>
                    <th className="py-2.5 px-2">Type</th>
                    <th className="py-2.5 px-2">Particulars</th>
                    <th className="py-2.5 px-2">Amount</th>
                    <th className="py-2.5 px-2">Status</th>
                    {canCollect && (
                      <th className="py-2.5 pl-2 pr-3.5 text-right">Action</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef5f3]">
                  {(bill.items || []).length === 0 ? (
                    <tr>
                      <td
                        colSpan={canCollect ? 7 : 6}
                        className="py-8 text-center text-[#5c6d70]"
                      >
                        Is patient ke liye abhi koi OPD, Lab ya billing entry nahi hai.
                      </td>
                    </tr>
                  ) : (
                    bill.items.map((item) => (
                      <tr key={item.id} className="hover:bg-[#f9fdfc]">
                        <td className="py-2.5 pl-3.5 pr-2 font-semibold text-[#0f766e] whitespace-nowrap">
                          {item.code}
                        </td>
                        <td className="py-2.5 px-2 text-[#4b5563] whitespace-nowrap">
                          {item.date}
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span className="inline-flex rounded-md bg-[#eff8f5] px-2 py-0.5 text-[11px] font-semibold text-[#0f766e]">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-2">
                          <p className="font-semibold text-[#0b1315]">
                            {item.title}
                          </p>
                          {item.doctorName && (
                            <p className="text-[11px] text-[#5c6d70]">
                              Dr: {item.doctorName}
                            </p>
                          )}
                        </td>
                        <td className="py-2.5 px-2 font-bold text-[#0b1315] whitespace-nowrap">
                          {formatInr(item.amount)}
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              item.paymentStatus === 'Paid'
                                ? 'bg-[#e3f7ef] text-[#059669]'
                                : item.paymentStatus === 'Pending'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {item.paymentStatus}
                          </span>
                        </td>
                        {canCollect && (
                          <td className="py-2.5 pl-2 pr-3.5 text-right whitespace-nowrap">
                            {item.paymentStatus === 'Pending' &&
                            item.source !== 'manual' ? (
                              <button
                                type="button"
                                disabled={collectingId === item.id}
                                onClick={() => handleMarkPaid(item)}
                                className="rounded-lg bg-[#00a878] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#009167] disabled:opacity-60 cursor-pointer"
                              >
                                {collectingId === item.id
                                  ? 'Saving...'
                                  : 'Mark Paid'}
                              </button>
                            ) : (
                              <span className="text-[11px] text-[#6b7c80]">
                                {item.paymentMode}
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5 pt-3 border-t border-[#eef5f3]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] cursor-pointer"
          >
            Close
          </button>
          {bill && (
            <button
              type="button"
              onClick={handlePrintBill}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] cursor-pointer"
            >
              <NavIcon name="file-text" className="h-4 w-4" />
              <span>Print A4 Bill</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default PatientBillModal
