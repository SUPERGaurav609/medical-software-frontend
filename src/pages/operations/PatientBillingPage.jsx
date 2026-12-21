import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchAllPatientBills } from '../../api/hospitalAdminApi'
import { NavIcon } from '../../components/common/DashboardIcons'
import PatientBillModal from '../../components/operations/PatientBillModal'

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function formatInr(amount) {
  return INR.format(Number(amount || 0))
}

function PatientBillingPage({ onNavigate, currentUser }) {
  const isGlobalAdmin =
    currentUser?.role === 'Admin' && !currentUser?.hospitalId
  const canCollect =
    currentUser?.role === 'Admin' ||
    ['Hospital Admin', 'Sub-Admin', 'Sub Admin'].includes(currentUser?.role) ||
    Boolean(currentUser?.permissions?.['hospital-admin']?.edit)

  const [selectedHospitalId, setSelectedHospitalId] = useState(
    currentUser?.hospitalId || 'all',
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [hospitals, setHospitals] = useState([])
  const [patientBills, setPatientBills] = useState([])
  const [summary, setSummary] = useState({
    totalPatients: 0,
    billedPatientsCount: 0,
    pendingPatientsCount: 0,
    totalBilled: 0,
    totalPaid: 0,
    totalPending: 0,
  })
  const [selectedPatient, setSelectedPatient] = useState(null)

  const refreshBills = useCallback(async (hospId) => {
    setLoading(true)
    try {
      const res = await fetchAllPatientBills({ hospitalId: hospId })
      setPatientBills(res.patientBills || [])
      setSummary(res.summary || {})
      setHospitals(res.hospitals || [])
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to load patient bills.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchAllPatientBills({ hospitalId: selectedHospitalId })
      .then((res) => {
        if (!active) return
        setPatientBills(res.patientBills || [])
        setSummary(res.summary || {})
        setHospitals(res.hospitals || [])
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load patient bills.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [selectedHospitalId])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return patientBills.filter((p) => {
      if (statusFilter === 'Pending' && p.pendingAmount <= 0) return false
      if (
        statusFilter === 'Paid' &&
        (p.totalBilled <= 0 || p.pendingAmount > 0)
      ) {
        return false
      }
      if (statusFilter === 'Zero' && p.itemsCount > 0) return false
      if (!q) return true
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.uhid || '').toLowerCase().includes(q) ||
        (p.phone || '').toLowerCase().includes(q)
      )
    })
  }, [patientBills, searchQuery, statusFilter])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Patient Billing &amp; Invoices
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
            <span className="font-medium text-[#2c3e3d]">Patient Billing</span>
          </nav>
        </div>

        {isGlobalAdmin && hospitals.length > 0 && (
          <select
            value={selectedHospitalId}
            onChange={(e) => {
              setLoading(true)
              setSelectedHospitalId(e.target.value)
            }}
            aria-label="Filter by hospital"
            className="rounded-xl border border-[#d9ebe5] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#0b1315] focus:border-[#00a878] focus:outline-none cursor-pointer"
          >
            <option value="all">All Hospitals ({hospitals.length})</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} ({h.code})
              </option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* 4 Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <p className="text-[12.5px] font-semibold text-[#5c6d70]">
            Total Patients
          </p>
          <p className="mt-2 text-[26px] font-extrabold text-[#0b1315]">
            {loading ? '—' : summary.totalPatients || 0}
          </p>
          <p className="mt-1 text-[12px] text-[#5c6d70]">
            {summary.billedPatientsCount || 0} with billing records
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <p className="text-[12.5px] font-semibold text-[#5c6d70]">
            Total Billed Amount
          </p>
          <p className="mt-2 text-[26px] font-extrabold text-[#0b1315]">
            {loading ? '—' : formatInr(summary.totalBilled)}
          </p>
          <p className="mt-1 text-[12px] text-[#5c6d70]">
            OPD + Lab + Extra Charges
          </p>
        </div>

        <div className="rounded-2xl border border-[#b6ead6] bg-[#e3f7ef] p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <p className="text-[12.5px] font-semibold text-[#047857]">
            Total Paid / Collected
          </p>
          <p className="mt-2 text-[26px] font-extrabold text-[#059669]">
            {loading ? '—' : formatInr(summary.totalPaid)}
          </p>
          <p className="mt-1 text-[12px] text-[#047857]">
            Received from patients
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <p className="text-[12.5px] font-semibold text-amber-800">
            Pending Dues
          </p>
          <p className="mt-2 text-[26px] font-extrabold text-amber-700">
            {loading ? '—' : formatInr(summary.totalPending)}
          </p>
          <p className="mt-1 text-[12px] text-amber-800">
            {summary.pendingPatientsCount || 0} patients with balance due
          </p>
        </div>
      </section>

      {/* All Patients Billing Table */}
      <section className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 w-full lg:w-80 focus-within:border-[#00a878] focus-within:bg-white transition">
            <NavIcon name="search" className="h-4 w-4 shrink-0 text-[#6b7c80]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Patient Name, UHID or Phone..."
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'All', label: 'All Patients' },
              { id: 'Pending', label: 'Pending Dues' },
              { id: 'Paid', label: 'Fully Paid' },
              { id: 'Zero', label: 'No Charges' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-[#00a878] text-white'
                    : 'border border-[#e2eeeb] bg-[#f8fcfa] text-[#374151] hover:bg-[#eef7f4]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[920px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d]">
                <th className="py-3 pl-4 pr-3">UHID</th>
                <th className="py-3 px-3">Patient &amp; Contact</th>
                <th className="py-3 px-3">OPD Fees</th>
                <th className="py-3 px-3">Lab Tests</th>
                <th className="py-3 px-3">Other</th>
                <th className="py-3 px-3">Total Bill</th>
                <th className="py-3 px-3">Paid</th>
                <th className="py-3 px-3">Pending Due</th>
                <th className="py-3 pl-3 pr-4 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13px]">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#5c6d70]">
                    Calculating bills for all patients...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#5c6d70]">
                    No patients match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((p, idx) => (
                  <tr
                    key={`${p.patientId || p.name}-${idx}`}
                    className="hover:bg-[#f9fdfc]"
                  >
                    <td className="py-3.5 pl-4 pr-3 font-semibold text-[#0f766e] whitespace-nowrap">
                      {p.uhid || 'Walk-in'}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-semibold text-[#0b1315]">{p.name}</p>
                      <p className="text-[11.5px] text-[#5c6d70]">
                        {p.phone || '—'}
                        {p.age ? ` · ${p.age}y` : ''}
                        {p.gender ? ` · ${p.gender}` : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                      {formatInr(p.opdAmount)}{' '}
                      <span className="text-[11px] text-[#6b7c80]">
                        ({p.opdCount})
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                      {formatInr(p.labAmount)}{' '}
                      <span className="text-[11px] text-[#6b7c80]">
                        ({p.labCount})
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                      {formatInr(p.otherAmount)}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-[#0b1315] whitespace-nowrap">
                      {formatInr(p.totalBilled)}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#059669] whitespace-nowrap">
                      {formatInr(p.paidAmount)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {p.pendingAmount > 0 ? (
                        <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-[12px] font-bold text-amber-700">
                          {formatInr(p.pendingAmount)}
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-[#e3f7ef] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#059669]">
                          {p.totalBilled > 0 ? 'Settled' : '₹0'}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPatient({
                            id: p.patientId,
                            name: p.name,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#00a878] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#009167] transition cursor-pointer"
                      >
                        <NavIcon name="file-text" className="h-3.5 w-3.5" />
                        <span>View / Print Bill</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedPatient && (
        <PatientBillModal
          initialPatient={selectedPatient}
          hospitalId={selectedHospitalId}
          canCollect={canCollect}
          onClose={() => setSelectedPatient(null)}
          onUpdated={() => refreshBills(selectedHospitalId)}
        />
      )}
    </div>
  )
}

export default PatientBillingPage
