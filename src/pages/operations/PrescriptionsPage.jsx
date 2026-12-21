import { useEffect, useMemo, useState } from 'react'
import { NavIcon } from '../../components/common/DashboardIcons'
import ConfirmModal from '../../components/common/ConfirmModal'
import SlipFrame from '../../components/common/SlipFrame'
import { PrescriptionModal } from '../../components/operations/PrescriptionModal'
import {
  fetchPrescriptions,
  createPrescription,
  updatePrescription,
  deletePrescription,
} from '../../api/prescriptionApi'
import { fetchDoctors } from '../../api/doctorApi'
import { fetchPatients } from '../../api/patientApi'
import { printSlipDocument } from '../../utils/printDocument'

function PrescriptionsPage({ onNavigate }) {
  const [prescriptions, setPrescriptions] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedRx, setSelectedRx] = useState(null)
  const [modalMode, setModalMode] = useState(null)
  const [editingRx, setEditingRx] = useState(null)
  const [deletingRx, setDeletingRx] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchPrescriptions(),
      fetchDoctors(),
      fetchPatients().catch(() => ({ patients: [] })),
    ])
      .then(([rxRes, docRes, patRes]) => {
        if (!active) return
        setPrescriptions(rxRes.prescriptions || [])
        setDoctors(docRes.doctors || [])
        setPatients(patRes.patients || [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load prescriptions.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return prescriptions.filter((rx) => {
      const matchesStatus = statusFilter === 'All' || rx.status === statusFilter
      const matchesQuery =
        !q ||
        rx.code?.toLowerCase().includes(q) ||
        rx.patientName?.toLowerCase().includes(q) ||
        rx.doctorName?.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [prescriptions, searchQuery, statusFilter])

  const handleToggleStatus = async (rx) => {
    const nextStatus = rx.status === 'Dispensed' ? 'Pending' : 'Dispensed'
    try {
      const res = await updatePrescription(rx.id, { status: nextStatus })
      setPrescriptions((prev) =>
        prev.map((item) => (item.id === rx.id ? res.prescription : item))
      )
    } catch (err) {
      setError(err.message || 'Failed to update prescription status.')
    }
  }

  const handleSave = async (payload) => {
    if (modalMode === 'edit' && editingRx) {
      const res = await updatePrescription(editingRx.id, payload)
      setPrescriptions((prev) =>
        prev.map((item) => (item.id === editingRx.id ? res.prescription : item))
      )
    } else {
      const res = await createPrescription(payload)
      setPrescriptions((prev) => [res.prescription, ...prev])
    }
    setModalMode(null)
    setEditingRx(null)
  }

  const handleDelete = async () => {
    if (!deletingRx) return
    try {
      await deletePrescription(deletingRx.id)
      setPrescriptions((prev) =>
        prev.filter((item) => item.id !== deletingRx.id)
      )
      setDeletingRx(null)
    } catch (err) {
      setError(err.message || 'Failed to delete prescription.')
      setDeletingRx(null)
    }
  }

  const handlePrintRx = (rx) => {
    const listHtml = (rx.medicines || [])
      .map(
        (m, i) =>
          `<div style="padding:4px 0;">${i + 1}. <strong>${m.name}</strong> &ndash; ${m.dosage} (${m.duration})</div>`
      )
      .join('')

    printSlipDocument({
      slipTitle: 'Digital Prescription',
      subtitle: 'Hospital',
      bodyHtml: `
        <div class="body">
          <div class="kv-row"><span class="kv-label">Patient:</span><span class="kv-val">${rx.patientName}</span></div>
          <div class="kv-row"><span class="kv-label">Doctor:</span><span class="kv-val">${rx.doctorName}</span></div>
          <div class="kv-row"><span class="kv-label">Date:</span><span class="kv-val">${rx.date}</span></div>
          <div class="divider"></div>
          <div style="font-weight:700;margin-bottom:8px;">Prescription:</div>
          ${listHtml}
          <div class="sig-wrap">
            <div style="font-family:cursive;font-size:18px;color:#374151;margin-bottom:2px;">${rx.doctorName.replace('Dr. ', '')}</div>
            <div class="sig-name">${rx.doctorName}</div>
            <div class="sig-role">Consultant Physician</div>
          </div>
        </div>
      `,
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Prescriptions
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[#5c6d70]"
          >
            <button
              type="button"
              onClick={() => onNavigate?.('dashboard')}
              className="font-medium hover:text-[#00a878] transition cursor-pointer"
            >
              Dashboard
            </button>
            <span>/</span>
            <span className="font-medium text-[#2c3e3d]">Prescriptions</span>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRx(null)
            setModalMode('add')
          }}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#00a878] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_4px_12px_rgba(0,168,120,0.22)] hover:bg-[#00946a] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          Add Prescription
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 w-full sm:w-72 focus-within:border-[#00a878] focus-within:bg-white transition">
            <NavIcon name="search" className="h-4 w-4 shrink-0 text-[#6b7c80]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Rx ID, Patient or Doctor..."
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="relative w-full sm:w-44">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Dispensed">Dispensed</option>
              <option value="Pending">Pending</option>
            </select>
            <NavIcon
              name="chevron-down"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12.5px] font-semibold text-[#2c3e3d]">
                <th className="whitespace-nowrap py-3 pl-4 pr-3">Rx ID</th>
                <th className="whitespace-nowrap py-3 px-3">Patient</th>
                <th className="whitespace-nowrap py-3 px-3">Prescribed By</th>
                <th className="whitespace-nowrap py-3 px-3">Date</th>
                <th className="whitespace-nowrap py-3 px-3">Medicines</th>
                <th className="whitespace-nowrap py-3 px-3">Status</th>
                <th className="whitespace-nowrap py-3 pl-3 pr-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13.5px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-[#5c6d70]"
                  >
                    Loading prescriptions...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-[#5c6d70]"
                  >
                    No prescriptions found.
                  </td>
                </tr>
              ) : (
                filtered.map((rx) => (
                  <tr
                    key={rx.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="whitespace-nowrap py-3.5 pl-4 pr-3 font-semibold text-[#0f766e]">
                      {rx.code}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 font-medium text-[#0b1315]">
                      {rx.patientName}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#374151]">
                      {rx.doctorName}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#4b5563]">
                      {rx.date}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#4b5563]">
                      {rx.medicines?.length || 0} items
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(rx)}
                        title="Click to toggle pharmacy status"
                        className={`inline-flex whitespace-nowrap rounded-full px-3 py-0.5 text-[12px] font-semibold transition cursor-pointer ${
                          rx.status === 'Dispensed'
                            ? 'bg-[#e3f7ef] text-[#059669]'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {rx.status}
                      </button>
                    </td>
                    <td className="whitespace-nowrap py-3.5 pl-3 pr-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedRx(rx)}
                          className="whitespace-nowrap rounded-lg border border-[#dfece8] bg-[#f8fcfa] px-3 py-1 text-[12px] font-semibold text-[#00a878] hover:bg-[#eaf7f3] transition cursor-pointer"
                        >
                          View Rx
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRx(rx)
                            setModalMode('edit')
                          }}
                          title="Edit Prescription"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfece8] bg-white text-[#4b5563] hover:border-[#00a878] hover:text-[#00a878] transition cursor-pointer"
                        >
                          <NavIcon name="pencil" className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingRx(rx)}
                          title="Delete Prescription"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfece8] bg-white text-[#4b5563] hover:border-[#ef4444] hover:text-[#ef4444] transition cursor-pointer"
                        >
                          <NavIcon name="trash" className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Digital Prescription Slip Modal */}
      {selectedRx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#dfeeea] bg-[#f8fcfa] p-5 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
            <div className="flex items-center justify-end mb-2">
              <button
                type="button"
                onClick={() => setSelectedRx(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-white transition cursor-pointer"
              >
                <NavIcon name="close" className="h-4 w-4" />
              </button>
            </div>

            <SlipFrame title="Digital Prescription" subtitle="Hospital">
              <div className="space-y-1.5 text-[13px] pb-3.5 border-b border-[#e8f1ee]">
                <div className="flex">
                  <span className="w-20 shrink-0 font-bold text-[#0b1315]">
                    Patient:
                  </span>
                  <span className="text-[#1f2937]">{selectedRx.patientName}</span>
                </div>
                <div className="flex">
                  <span className="w-20 shrink-0 font-bold text-[#0b1315]">
                    Doctor:
                  </span>
                  <span className="text-[#1f2937]">{selectedRx.doctorName}</span>
                </div>
                <div className="flex">
                  <span className="w-20 shrink-0 font-bold text-[#0b1315]">
                    Date:
                  </span>
                  <span className="text-[#1f2937]">{selectedRx.date}</span>
                </div>
              </div>

              <div className="pt-3.5">
                <p className="text-[13px] font-bold text-[#0b1315] mb-2">
                  Prescription:
                </p>
                <ol className="space-y-1.5 text-[13px] text-[#1f2937]">
                  {(selectedRx.medicines || []).map((med, i) => (
                    <li key={i}>
                      {i + 1}. <span className="font-semibold">{med.name}</span>{' '}
                      – {med.dosage} ({med.duration})
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mt-7 text-right">
                <p className="font-serif italic text-[17px] text-[#374151]">
                  {selectedRx.doctorName.replace('Dr. ', '')}
                </p>
                <p className="text-[13px] font-bold text-[#0b1315]">
                  {selectedRx.doctorName}
                </p>
                <p className="text-[11.5px] text-[#5c6d70]">
                  Consultant Physician
                </p>
              </div>
            </SlipFrame>

            <div className="mt-4 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedRx(null)}
                className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] transition cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handlePrintRx(selectedRx)}
                className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] cursor-pointer"
              >
                Print A4 Prescription
              </button>
            </div>
          </div>
        </div>
      )}

      {modalMode && (
        <PrescriptionModal
          prescription={modalMode === 'edit' ? editingRx : null}
          patients={patients}
          doctors={doctors}
          onClose={() => {
            setModalMode(null)
            setEditingRx(null)
          }}
          onSave={handleSave}
        />
      )}

      {deletingRx && (
        <ConfirmModal
          title="Delete Prescription"
          message={`Are you sure you want to delete prescription ${deletingRx.code} for ${deletingRx.patientName}? This action cannot be undone.`}
          confirmLabel="Delete"
          onCancel={() => setDeletingRx(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

export default PrescriptionsPage
