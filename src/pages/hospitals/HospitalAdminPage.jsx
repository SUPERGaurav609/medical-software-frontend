import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchDepartments } from '../../api/departmentApi'
import {
  collectFeePayment,
  createHospitalTransaction,
  deleteHospitalTransaction,
  fetchHospitalAdminOverview,
  updateHospitalTransaction,
} from '../../api/hospitalAdminApi'
import { fetchRoles } from '../../api/roleApi'
import { createUser } from '../../api/userApi'
import ConfirmModal from '../../components/common/ConfirmModal'
import { NavIcon } from '../../components/common/DashboardIcons'
import UserModal from '../../components/users/UserModal'

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function formatInr(amount) {
  return INR.format(Number(amount || 0))
}

const CATEGORIES = [
  'OPD',
  'Lab',
  'Pharmacy',
  'IPD',
  'Consultation',
  'Salary',
  'Equipment',
  'Maintenance',
  'Other',
]
const MODES = ['Cash', 'UPI', 'Card', 'Online', 'Bank Transfer']

const QUICK_MANAGE_LINKS = [
  { id: 'doctors', label: 'Doctors', icon: 'user' },
  { id: 'appointments', label: 'Appointments', icon: 'calendar' },
  { id: 'patients', label: 'Patients', icon: 'user-card' },
  { id: 'test-orders', label: 'Test Orders', icon: 'list-checks' },
  { id: 'lab-reports', label: 'Lab Reports', icon: 'microscope' },
  { id: 'departments', label: 'Departments', icon: 'building' },
  { id: 'lab-catalog', label: 'Lab Catalog', icon: 'flask' },
  { id: 'all-users', label: 'Staff & Users', icon: 'users' },
]

function TransactionModal({ initialData, hospitals, defaultHospitalId, isHospitalScoped, onClose, onSave }) {
  const isEditing = Boolean(initialData?.id)
  const [hospitalId, setHospitalId] = useState(
    initialData?.hospitalId || (defaultHospitalId !== 'all' ? defaultHospitalId : '') || hospitals[0]?.id || '',
  )
  const [type, setType] = useState(initialData?.type || 'Income')
  const [category, setCategory] = useState(initialData?.category || 'OPD')
  const [title, setTitle] = useState(initialData?.title || '')
  const [patientName, setPatientName] = useState(initialData?.patientName || '')
  const [amount, setAmount] = useState(initialData?.amount ?? '')
  const [paymentMode, setPaymentMode] = useState(initialData?.paymentMode || 'Cash')
  const [paymentStatus, setPaymentStatus] = useState(initialData?.paymentStatus || 'Paid')
  const [date, setDate] = useState(
    initialData?.date || new Date().toISOString().slice(0, 10),
  )
  const [notes, setNotes] = useState(initialData?.notes || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Title / description is required.')
      return
    }
    const numAmt = Number(amount)
    if (amount === '' || Number.isNaN(numAmt) || numAmt < 0) {
      setError('Please enter a valid amount.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSave({
        id: initialData?.id,
        hospitalId: hospitalId || null,
        type,
        category,
        title: title.trim(),
        patientName: patientName.trim(),
        doctorName: initialData?.doctorName || '',
        amount: numAmt,
        paymentMode,
        paymentStatus,
        date,
        notes: notes.trim(),
      })
    } catch (err) {
      setError(err.message || 'Failed to save transaction.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#eef5f3]">
          <div>
            <h2 className="text-[18px] font-bold text-[#0b1315]">
              {isEditing ? 'Edit Transaction' : 'Record Income / Expense'}
            </h2>
            <p className="text-[12.5px] text-[#5c6d70]">
              Add hospital billing, OPD/IPD collection, or expense entry.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-[#f0f7f5] cursor-pointer"
          >
            <NavIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-[12.5px] font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {['Income', 'Expense'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t)
                  if (t === 'Expense' && ['OPD', 'Lab', 'Consultation'].includes(category)) {
                    setCategory('Maintenance')
                  } else if (t === 'Income' && ['Salary', 'Equipment', 'Maintenance'].includes(category)) {
                    setCategory('OPD')
                  }
                }}
                className={`rounded-xl border py-2 text-[13px] font-bold transition cursor-pointer ${
                  type === t
                    ? t === 'Income'
                      ? 'border-[#00a878] bg-[#e3f7ef] text-[#047857]'
                      : 'border-rose-500 bg-rose-50 text-rose-700'
                    : 'border-[#dceae6] bg-white text-[#475569]'
                }`}
              >
                {t === 'Income' ? '+ Income (Paisa Aaya)' : '- Expense (Kharch)'}
              </button>
            ))}
          </div>

          {!isHospitalScoped && hospitals.length > 0 && (
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Hospital / Branch
              </label>
              <select
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              >
                <option value="">Main / Global</option>
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Amount (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 500"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              Title / Particulars <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. OPD Fee, Pharmacy Bill, Medicine Purchase"
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Patient Name (Optional)
              </label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Patient name"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              >
                {MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Payment Status
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional remarks"
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] disabled:opacity-65 cursor-pointer"
            >
              {saving ? 'Saving...' : isEditing ? 'Update Entry' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function CollectPaymentModal({ entry, onClose, onConfirm }) {
  const [amount, setAmount] = useState(entry?.amount ?? 0)
  const [paymentMode, setPaymentMode] = useState(entry?.paymentMode || 'Cash')
  const [paymentStatus, setPaymentStatus] = useState('Paid')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onConfirm({
        source: entry.source,
        sourceId: entry.sourceId,
        amount: Number(amount) || 0,
        paymentMode,
        paymentStatus,
      })
    } catch (err) {
      setError(err.message || 'Failed to update payment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        <div className="flex items-center justify-between pb-3 border-b border-[#eef5f3]">
          <div>
            <h2 className="text-[17px] font-bold text-[#0b1315]">
              Collect Fee Payment
            </h2>
            <p className="text-[12px] text-[#5c6d70]">
              {entry.code} · {entry.patientName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-[#f0f7f5] cursor-pointer"
          >
            <NavIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[12px] text-rose-700">
              {error}
            </div>
          )}
          <div className="rounded-xl bg-[#f4f9f7] border border-[#e3efec] p-3 text-[12.5px]">
            <p className="font-semibold text-[#0b1315]">{entry.title}</p>
            <p className="text-[#5c6d70] mt-0.5">
              Doctor: {entry.doctorName || '—'} · Date: {entry.date}
            </p>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              Fee Amount (₹)
            </label>
            <input
              type="number"
              min="0"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[14px] font-bold text-[#0b1315] focus:border-[#00a878] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3 py-2 text-[13px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              >
                {MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Status
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3 py-2 text-[13px] text-[#111827] focus:border-[#00a878] focus:outline-none"
              >
                <option value="Paid">Paid (Collected)</option>
                <option value="Pending">Pending</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] cursor-pointer"
            >
              {saving ? 'Updating...' : 'Confirm Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function HospitalAdminPage({ onNavigate, currentUser }) {
  const isGlobalAdmin =
    currentUser?.role === 'Admin' && !currentUser?.hospitalId

  const [selectedHospitalId, setSelectedHospitalId] = useState(
    currentUser?.hospitalId || 'all',
  )
  const [range, setRange] = useState('30d')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [data, setData] = useState({
    summary: {
      totalRevenue: 0,
      todayRevenue: 0,
      opdRevenue: 0,
      labRevenue: 0,
      otherIncome: 0,
      totalExpenses: 0,
      netBalance: 0,
      pendingAmount: 0,
      hospitalsCount: 0,
      doctorsCount: 0,
      staffCount: 0,
      appointmentsCount: 0,
      testOrdersCount: 0,
      publishedReportsCount: 0,
    },
    paymentModes: [],
    dailyTrend: [],
    hospitalBreakdown: [],
    hospitalAdmins: [],
    transactions: [],
    hospitals: [],
  })

  const [roles, setRoles] = useState([])
  const [departments, setDepartments] = useState([])
  const [txnFilter, setTxnFilter] = useState('All')
  const [txnSearch, setTxnSearch] = useState('')

  const [txnModalOpen, setTxnModalOpen] = useState(false)
  const [editingTxn, setEditingTxn] = useState(null)
  const [deletingTxn, setDeletingTxn] = useState(null)
  const [collectingEntry, setCollectingEntry] = useState(null)
  const [adminModalOpen, setAdminModalOpen] = useState(false)

  const applyOverviewResponse = useCallback((res) => {
    setData({
      summary: res.summary || {},
      paymentModes: res.paymentModes || [],
      dailyTrend: res.dailyTrend || [],
      hospitalBreakdown: res.hospitalBreakdown || [],
      hospitalAdmins: res.hospitalAdmins || [],
      transactions: res.transactions || [],
      hospitals: res.hospitals || [],
    })
  }, [])

  const loadOverview = useCallback(
    async (hospId, rng) => {
      setLoading(true)
      setError('')
      try {
        const res = await fetchHospitalAdminOverview({
          hospitalId: hospId,
          range: rng,
        })
        applyOverviewResponse(res)
      } catch (err) {
        setError(err.message || 'Failed to load Hospital Admin dashboard.')
      } finally {
        setLoading(false)
      }
    },
    [applyOverviewResponse],
  )

  useEffect(() => {
    let active = true
    fetchHospitalAdminOverview({
      hospitalId: selectedHospitalId,
      range,
    })
      .then((res) => {
        if (!active) return
        applyOverviewResponse(res)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load Hospital Admin dashboard.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [applyOverviewResponse, selectedHospitalId, range])

  useEffect(() => {
    if (!isGlobalAdmin) return
    Promise.all([
      fetchRoles().catch(() => ({ roles: [] })),
      fetchDepartments().catch(() => ({ departments: [] })),
    ]).then(([rRes, dRes]) => {
      setRoles(rRes.roles || [])
      setDepartments(dRes.departments || [])
    })
  }, [isGlobalAdmin])

  const selectedHospitalObj = useMemo(
    () => data.hospitals.find((h) => h.id === selectedHospitalId) || null,
    [data.hospitals, selectedHospitalId],
  )

  const filteredTransactions = useMemo(() => {
    const q = txnSearch.trim().toLowerCase()
    return (data.transactions || []).filter((t) => {
      if (txnFilter === 'Paid' && t.paymentStatus !== 'Paid') return false
      if (txnFilter === 'Pending' && t.paymentStatus !== 'Pending') return false
      if (txnFilter === 'OPD' && t.category !== 'OPD' && t.category !== 'Consultation') return false
      if (txnFilter === 'Lab' && t.category !== 'Lab') return false
      if (txnFilter === 'Expense' && t.type !== 'Expense') return false
      if (!q) return true
      return (
        (t.code || '').toLowerCase().includes(q) ||
        (t.title || '').toLowerCase().includes(q) ||
        (t.patientName || '').toLowerCase().includes(q) ||
        (t.doctorName || '').toLowerCase().includes(q) ||
        (t.hospitalName || '').toLowerCase().includes(q)
      )
    })
  }, [data.transactions, txnFilter, txnSearch])

  const maxDailyTotal = useMemo(() => {
    const vals = (data.dailyTrend || []).map((d) =>
      Math.max(d.total || 0, d.expense || 0),
    )
    return Math.max(100, ...vals)
  }, [data.dailyTrend])

  const handleSaveTransaction = async (payload) => {
    if (payload.id) {
      await updateHospitalTransaction(payload.id, payload)
      setNotice('Transaction updated successfully.')
    } else {
      await createHospitalTransaction(payload)
      setNotice('Transaction recorded successfully.')
    }
    setTxnModalOpen(false)
    setEditingTxn(null)
    await loadOverview(selectedHospitalId, range)
  }

  const handleDeleteTransaction = async () => {
    if (!deletingTxn) return
    try {
      await deleteHospitalTransaction(deletingTxn.sourceId || deletingTxn.id)
      setNotice(`Deleted ${deletingTxn.code}.`)
      setDeletingTxn(null)
      await loadOverview(selectedHospitalId, range)
    } catch (err) {
      setError(err.message || 'Failed to delete transaction.')
      setDeletingTxn(null)
    }
  }

  const handleConfirmCollect = async (payload) => {
    const res = await collectFeePayment(payload)
    setNotice(res.message || 'Payment updated.')
    setCollectingEntry(null)
    await loadOverview(selectedHospitalId, range)
  }

  const handleCreateHospitalAdmin = async (userPayload) => {
    const res = await createUser({
      ...userPayload,
      role: 'Hospital Admin',
      hospitalId:
        userPayload.hospitalId ||
        (selectedHospitalId !== 'all' ? selectedHospitalId : null),
    })
    const pwdNote = res.generatedPassword
      ? ` (Password: ${res.generatedPassword})`
      : ''
    setNotice(`Created Hospital Admin "${res.user.name}"${pwdNote}`)
    setAdminModalOpen(false)
    await loadOverview(selectedHospitalId, range)
  }

  const s = data.summary

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
              Hospital Admin &amp; Revenue Console
            </h1>
            {selectedHospitalObj ? (
              <span className="inline-flex items-center rounded-full bg-[#e3f7ef] border border-[#b6ead6] px-3 py-0.5 text-[12px] font-bold text-[#047857]">
                {selectedHospitalObj.name} ({selectedHospitalObj.code})
              </span>
            ) : currentUser?.hospitalName ? (
              <span className="inline-flex items-center rounded-full bg-[#e3f7ef] border border-[#b6ead6] px-3 py-0.5 text-[12px] font-bold text-[#047857]">
                {currentUser.hospitalName}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-[#eef7f4] border border-[#d6ede7] px-3 py-0.5 text-[12px] font-semibold text-[#0f766e]">
                All Hospitals Combined
              </span>
            )}
          </div>
          <p className="mt-1 text-[12.5px] text-[#5c6d70]">
            Track total collection (OPD fees, Lab revenue, billing &amp; expenses) and manage hospital operations from one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isGlobalAdmin && (
            <select
              value={selectedHospitalId}
              onChange={(e) => {
                setLoading(true)
                setSelectedHospitalId(e.target.value)
              }}
              aria-label="Filter by hospital"
              className="rounded-xl border border-[#d9ebe5] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#0b1315] focus:border-[#00a878] focus:outline-none cursor-pointer"
            >
              <option value="all">All Hospitals ({data.hospitals.length})</option>
              {data.hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.code})
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex rounded-xl border border-[#dfece8] bg-white p-1">
            {[
              { id: '7d', label: '7D' },
              { id: '30d', label: '30D' },
              { id: 'all', label: 'All' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setLoading(true)
                  setRange(opt.id)
                }}
                className={`rounded-lg px-3 py-1 text-[12px] font-bold transition cursor-pointer ${
                  range === opt.id
                    ? 'bg-[#00a878] text-white'
                    : 'text-[#4b5563] hover:bg-[#f4f9f7]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {isGlobalAdmin && (
            <button
              type="button"
              onClick={() => setAdminModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00a878] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#008f6b] hover:bg-[#eafaf5] transition cursor-pointer"
            >
              <NavIcon name="shield" className="h-4 w-4" />
              <span>+ Hospital Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setEditingTxn(null)
              setTxnModalOpen(true)
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] transition cursor-pointer"
          >
            <NavIcon name="plus" className="h-4 w-4" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#b6ead6] bg-[#e3f7ef] px-4 py-3 text-[13px] font-semibold text-[#059669] flex items-center justify-between gap-3">
          <span>✓ {notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* 4 Financial KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          style={{
            background: 'linear-gradient(135deg, #00a878 0%, #0f766e 100%)',
          }}
          className="rounded-2xl border border-[#009b70] bg-[#009b70] p-5 text-white shadow-[0_10px_24px_rgba(0,168,120,0.22)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-semibold text-white/90">
              Total Paisa Collected
            </span>
            <span
              style={{ backgroundColor: 'rgba(255,255,255,0.20)' }}
              className="rounded-lg px-2.5 py-0.5 text-[11px] font-bold text-white"
            >
              Today: {formatInr(s.todayRevenue)}
            </span>
          </div>
          <p className="mt-2.5 text-[28px] font-extrabold tracking-tight text-white">
            {loading ? '—' : formatInr(s.totalRevenue)}
          </p>
          <p className="mt-1.5 text-[12px] text-white/90">
            Net Balance (after {formatInr(s.totalExpenses)} expense):{' '}
            <span className="font-bold text-white">{formatInr(s.netBalance)}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[#5c6d70]">
              OPD &amp; Consultation Fees
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e4f7f1] text-[#00a878]">
              <NavIcon name="stethoscope" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-[26px] font-extrabold text-[#0b1315]">
            {loading ? '—' : formatInr(s.opdRevenue)}
          </p>
          <p className="mt-1.5 text-[12px] text-[#5c6d70]">
            {s.appointmentsCount || 0} appointments · {s.doctorsCount || 0} doctors
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[#5c6d70]">
              Lab &amp; Diagnostic Revenue
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-[#0284c7]">
              <NavIcon name="microscope" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-[26px] font-extrabold text-[#0b1315]">
            {loading ? '—' : formatInr(s.labRevenue)}
          </p>
          <p className="mt-1.5 text-[12px] text-[#5c6d70]">
            {s.testOrdersCount || 0} test orders · Other Income: {formatInr(s.otherIncome)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-[#5c6d70]">
              Pending Dues &amp; Expenses
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <NavIcon name="wallet" className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-[26px] font-extrabold text-amber-700">
            {loading ? '—' : formatInr(s.pendingAmount)}
          </p>
          <p className="mt-1.5 text-[12px] text-[#5c6d70]">
            Expenses: <span className="font-semibold text-rose-600">{formatInr(s.totalExpenses)}</span> · Staff: {s.staffCount || 0}
          </p>
        </div>
      </section>

      {/* Quick Manage Hospital Operations Hub */}
      <section className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div>
            <h2 className="text-[15.5px] font-bold text-[#0b1315]">
              Manage Hospital Operations
            </h2>
            <p className="text-[12px] text-[#5c6d70]">
              Direct shortcuts to manage doctors, patients, appointments, lab tests, and staff.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK_MANAGE_LINKS.map((item) => {
            const subLabel =
              item.id === 'doctors'
                ? `${s.doctorsCount || 0} doctors`
                : item.id === 'appointments'
                  ? `${s.appointmentsCount || 0} bookings`
                  : item.id === 'test-orders'
                    ? `${s.testOrdersCount || 0} orders`
                    : item.id === 'lab-reports'
                      ? `${s.publishedReportsCount || 0} published`
                      : item.id === 'all-users'
                        ? `${s.staffCount || 0} accounts`
                        : 'Open & manage'
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate?.(item.id)}
                className="flex items-center gap-3 rounded-xl border border-[#e3efec] bg-[#f8fcfa] px-3.5 py-3 text-left hover:border-[#00a878] hover:bg-[#e8f8f3] transition cursor-pointer"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e4f7f1] text-[#00a878]">
                  <NavIcon name={item.icon} className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#0b1315] truncate">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-[#5c6d70] truncate">
                    {subLabel}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Daily Revenue Chart + Payment Modes + Assigned Admins */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15.5px] font-bold text-[#0b1315]">
                Daily Collection Trend
              </h2>
              <p className="text-[12px] text-[#5c6d70]">
                OPD + Lab + Other Income vs Expenses
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-[#4b5563]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#00a878]" /> Collection
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" /> Expense
              </span>
            </div>
          </div>

          <div className="flex items-end gap-2 pt-4 overflow-x-auto">
            {(data.dailyTrend || []).map((pt) => {
              const incPx =
                pt.total > 0
                  ? Math.max(12, Math.round(((pt.total || 0) / maxDailyTotal) * 112))
                  : 4
              const expPx =
                pt.expense > 0
                  ? Math.max(10, Math.round(((pt.expense || 0) / maxDailyTotal) * 112))
                  : 0
              return (
                <div
                  key={pt.date}
                  className="flex-1 min-w-[38px] flex flex-col items-center gap-1.5"
                >
                  <span className="text-[10px] font-semibold text-[#0f766e] h-3.5">
                    {pt.total > 0 ? `₹${pt.total}` : ''}
                  </span>
                  <div className="w-full flex items-end justify-center gap-1 h-[116px] border-b border-[#eef5f3] pb-1">
                    <div
                      title={`${pt.label}: Income ${formatInr(pt.total)}`}
                      style={{
                        height: `${incPx}px`,
                        backgroundColor: pt.total > 0 ? '#00a878' : '#d6ede7',
                      }}
                      className="w-3.5 sm:w-4 rounded-t-md transition-all"
                    />
                    {expPx > 0 && (
                      <div
                        title={`${pt.label}: Expense ${formatInr(pt.expense)}`}
                        style={{ height: `${expPx}px` }}
                        className="w-2.5 sm:w-3 rounded-t-md bg-rose-400 transition-all"
                      />
                    )}
                  </div>
                  <span className="text-[10.5px] font-medium text-[#5c6d70] whitespace-nowrap">
                    {pt.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Payment Modes */}
          <div className="rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
            <h2 className="text-[15.5px] font-bold text-[#0b1315] mb-3">
              Payment Mode Breakdown
            </h2>
            {data.paymentModes.length === 0 ? (
              <p className="text-[12.5px] text-[#5c6d70] py-4">
                No paid collections recorded in this range yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.paymentModes.map((pm) => {
                  const pct =
                    s.totalRevenue > 0
                      ? Math.round((pm.amount / s.totalRevenue) * 100)
                      : 0
                  return (
                    <div key={pm.mode} className="space-y-1">
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="font-semibold text-[#111827]">
                          {pm.mode}{' '}
                          <span className="text-[11px] font-normal text-[#5c6d70]">
                            ({pm.count} txns)
                          </span>
                        </span>
                        <span className="font-bold text-[#0f766e]">
                          {formatInr(pm.amount)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#eef5f3] overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-[#00a878]"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Assigned Hospital Admins */}
          <div className="rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-[15px] font-bold text-[#0b1315]">
                Hospital Admins ({data.hospitalAdmins.length})
              </h2>
              {isGlobalAdmin && (
                <button
                  type="button"
                  onClick={() => setAdminModalOpen(true)}
                  className="text-[12px] font-bold text-[#009b72] hover:underline cursor-pointer"
                >
                  + Assign New
                </button>
              )}
            </div>
            {data.hospitalAdmins.length === 0 ? (
              <p className="text-[12.5px] text-[#5c6d70]">
                No Hospital Admin assigned yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {data.hospitalAdmins.map((ha) => (
                  <div
                    key={ha.id}
                    className="flex items-center justify-between rounded-xl border border-[#e8f1ee] bg-[#f8fcfa] px-3 py-2 text-[12.5px]"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0b1315] truncate">
                        {ha.name}
                      </p>
                      <p className="text-[11px] text-[#5c6d70] truncate">
                        {ha.email} · {ha.hospitalName}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#e3f7ef] px-2 py-0.5 text-[10.5px] font-bold text-[#059669]">
                      {ha.role}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Branch-wise Hospital Revenue Table (Global Admin view) */}
      {isGlobalAdmin && data.hospitalBreakdown.length > 0 && (
        <section className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
            <div>
              <h2 className="text-[16px] font-bold text-[#0b1315]">
                Hospital-wise Collection &amp; Management
              </h2>
              <p className="text-[12px] text-[#5c6d70]">
                Har hospital ka paisa (OPD + Lab + Other), pending dues, aur staff count.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
            <table className="w-full min-w-[920px] text-left border-collapse">
              <thead>
                <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d]">
                  <th className="py-3 pl-4 pr-3">Hospital</th>
                  <th className="py-3 px-3">Hospital Admin</th>
                  <th className="py-3 px-3">Doctors / Orders</th>
                  <th className="py-3 px-3">OPD ₹</th>
                  <th className="py-3 px-3">Lab ₹</th>
                  <th className="py-3 px-3">Pending ₹</th>
                  <th className="py-3 px-3">Total Paisa</th>
                  <th className="py-3 pl-3 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef5f3] text-[13px]">
                {data.hospitalBreakdown.map((h) => (
                  <tr key={h.id} className="hover:bg-[#f9fdfc]">
                    <td className="py-3 pl-4 pr-3">
                      <p className="font-semibold text-[#0b1315]">{h.name}</p>
                      <p className="text-[11.5px] text-[#5c6d70]">
                        {h.code} {h.city ? `· ${h.city}` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-[12.5px] text-[#374151]">
                      {h.admins?.length > 0
                        ? h.admins.map((a) => a.name).join(', ')
                        : 'Not Assigned'}
                    </td>
                    <td className="py-3 px-3 text-[#374151]">
                      {h.doctorsCount} Docs · {h.appointmentsCount} Appts ·{' '}
                      {h.testOrdersCount} Tests
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#0b1315]">
                      {formatInr(h.opdRevenue)}
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#0b1315]">
                      {formatInr(h.labRevenue)}
                    </td>
                    <td className="py-3 px-3 font-semibold text-amber-600">
                      {formatInr(h.pendingAmount)}
                    </td>
                    <td className="py-3 px-3 font-extrabold text-[#059669]">
                      {formatInr(h.totalRevenue)}
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setLoading(true)
                          setSelectedHospitalId(h.id)
                        }}
                        className="rounded-lg border border-[#d6ede7] bg-[#f4fbf8] px-3 py-1 text-[12px] font-semibold text-[#0f766e] hover:bg-[#e3f7ef] transition cursor-pointer"
                      >
                        Open Console
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Unified Payments & Billing Ledger */}
      <section className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-[16px] font-bold text-[#0b1315]">
              Payments, Fees &amp; Expense Ledger
            </h2>
            <p className="text-[12px] text-[#5c6d70]">
              OPD appointment fees, lab test orders, aur manual hospital billing/expenses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3 py-1.5 w-full sm:w-64 focus-within:border-[#00a878] focus-within:bg-white">
              <NavIcon name="search" className="h-4 w-4 text-[#6b7c80]" />
              <input
                type="text"
                value={txnSearch}
                onChange={(e) => setTxnSearch(e.target.value)}
                placeholder="Search code, patient, doctor..."
                className="w-full bg-transparent text-[12.5px] text-[#111827] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {['All', 'Paid', 'Pending', 'OPD', 'Lab', 'Expense'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTxnFilter(f)}
                  className={`rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition cursor-pointer ${
                    txnFilter === f
                      ? 'bg-[#00a878] text-white'
                      : 'border border-[#e2eeeb] bg-[#f8fcfa] text-[#374151] hover:bg-[#eef7f4]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[960px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d]">
                <th className="py-3 pl-4 pr-3">Receipt / Code</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Particulars &amp; Patient</th>
                <th className="py-3 px-3">Hospital</th>
                <th className="py-3 px-3">Mode</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13px]">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#5c6d70]">
                    Loading financial records...
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#5c6d70]">
                    No transactions match your filter.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-[#f9fdfc]">
                    <td className="py-3 pl-4 pr-3 font-semibold text-[#0f766e] whitespace-nowrap">
                      {t.code}
                    </td>
                    <td className="py-3 px-3 text-[#4b5563] whitespace-nowrap">
                      {t.date}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-lg px-2.5 py-0.5 text-[11.5px] font-semibold ${
                          t.type === 'Expense'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-[#eff8f5] text-[#0f766e]'
                        }`}
                      >
                        {t.type === 'Expense' ? `Expense · ${t.category}` : t.category}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-[#0b1315]">{t.title}</p>
                      <p className="text-[11.5px] text-[#5c6d70]">
                        {t.patientName ? `Patient: ${t.patientName}` : ''}
                        {t.patientName && t.doctorName ? ' · ' : ''}
                        {t.doctorName ? `Dr: ${t.doctorName}` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-[#4b5563] whitespace-nowrap">
                      {t.hospitalName || 'Main'}
                    </td>
                    <td className="py-3 px-3 text-[#374151] whitespace-nowrap">
                      {t.paymentMode}
                    </td>
                    <td
                      className={`py-3 px-3 font-bold whitespace-nowrap ${
                        t.type === 'Expense'
                          ? 'text-rose-600'
                          : 'text-[#0b1315]'
                      }`}
                    >
                      {t.type === 'Expense' ? '-' : ''}
                      {formatInr(t.amount)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                          t.paymentStatus === 'Paid'
                            ? 'bg-[#e3f7ef] text-[#059669]'
                            : t.paymentStatus === 'Pending'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {t.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                      {t.source === 'manual' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTxn(t)
                              setTxnModalOpen(true)
                            }}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#dfece8] text-[#00a878] hover:bg-[#e8f8f3] cursor-pointer"
                            title="Edit"
                          >
                            <NavIcon name="pencil" className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTxn(t)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#dfece8] text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="Delete"
                          >
                            <NavIcon name="trash" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setCollectingEntry(t)}
                          className={`rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition cursor-pointer ${
                            t.paymentStatus === 'Pending'
                              ? 'bg-[#00a878] text-white hover:bg-[#009167]'
                              : 'border border-[#dfece8] bg-[#f8fcfa] text-[#374151] hover:bg-[#eef7f4]'
                          }`}
                        >
                          {t.paymentStatus === 'Pending' ? 'Collect ₹' : 'Update Fee'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {txnModalOpen && (
        <TransactionModal
          initialData={editingTxn}
          hospitals={data.hospitals}
          defaultHospitalId={selectedHospitalId}
          isHospitalScoped={!isGlobalAdmin}
          onClose={() => {
            setTxnModalOpen(false)
            setEditingTxn(null)
          }}
          onSave={handleSaveTransaction}
        />
      )}

      {collectingEntry && (
        <CollectPaymentModal
          entry={collectingEntry}
          onClose={() => setCollectingEntry(null)}
          onConfirm={handleConfirmCollect}
        />
      )}

      {deletingTxn && (
        <ConfirmModal
          title="Delete Transaction"
          message={`Are you sure you want to delete ${deletingTxn.code} (${formatInr(deletingTxn.amount)})?`}
          confirmLabel="Delete"
          onCancel={() => setDeletingTxn(null)}
          onConfirm={handleDeleteTransaction}
        />
      )}

      {adminModalOpen && (
        <UserModal
          initialData={{
            role: 'Hospital Admin',
            hospitalId:
              selectedHospitalId !== 'all'
                ? selectedHospitalId
                : data.hospitals[0]?.id || '',
            department: 'Administration',
            status: 'Active',
          }}
          roles={roles}
          hospitals={data.hospitals}
          departments={departments}
          existingEmails={data.hospitalAdmins.map((a) => a.email)}
          isCreatePreset
          onClose={() => setAdminModalOpen(false)}
          onSave={handleCreateHospitalAdmin}
        />
      )}
    </div>
  )
}

export default HospitalAdminPage
