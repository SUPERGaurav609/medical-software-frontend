import { useCallback, useEffect, useMemo, useState } from 'react'

const Icon = ({ path, className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {path}
  </svg>
)

const CheckCircle2 = ({ className }) => (
  <Icon className={className} path={<><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>} />
)
const ClipboardList = ({ className }) => (
  <Icon className={className} path={<><rect width="8" height="4" x="8" y="2" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M12 11h4" /><path d="M12 16h4" /><path d="M8 11h.01" /><path d="M8 16h.01" /></>} />
)
const Clock = ({ className }) => (
  <Icon className={className} path={<><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>} />
)
const FileCheck2 = ({ className }) => (
  <Icon className={className} path={<><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><path d="m9 15 2 2 4-4" /></>} />
)
const FlaskConical = ({ className }) => (
  <Icon className={className} path={<><path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" /><path d="M8.5 2h7" /><path d="M7 16h10" /></>} />
)
const Lock = ({ className }) => (
  <Icon className={className} path={<><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>} />
)
const Plus = ({ className }) => (
  <Icon className={className} path={<><path d="M5 12h14" /><path d="M12 5v14" /></>} />
)
const RefreshCw = ({ className }) => (
  <Icon className={className} path={<><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" /></>} />
)
const Search = ({ className }) => (
  <Icon className={className} path={<><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>} />
)
const Trash2 = ({ className }) => (
  <Icon className={className} path={<><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></>} />
)
import {
  fetchTestOrders,
  updateTestOrder,
} from '../../api/testOrderApi'
import {
  createLabReport,
  fetchLabReports,
  updateLabReport,
} from '../../api/labReportApi'
import { fetchLabTests } from '../../api/labTestApi'

const PIPELINE_STAGES = [
  'Ordered',
  'Sample Collected',
  'Processing',
  'Result Entered',
  'Verified',
  'Published',
]

function stageBadge(status) {
  const s = (status || 'Ordered').toLowerCase()
  if (s === 'published') return 'bg-emerald-100 text-emerald-700'
  if (s === 'verified' || s === 'result entered') return 'bg-blue-100 text-blue-700'
  if (s === 'processing' || s === 'sample collected') return 'bg-amber-100 text-amber-700'
  return 'bg-slate-100 text-slate-700'
}

export function LabDashboardPage({ onNavigate, currentUser }) {
  const [orders, setOrders] = useState([])
  const [reports, setReports] = useState([])
  const [catalogCount, setCatalogCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [ordersData, reportsData, catalogData] = await Promise.all([
        fetchTestOrders(),
        fetchLabReports(),
        fetchLabTests(),
      ])
      setOrders(ordersData.testOrders || ordersData.orders || (Array.isArray(ordersData) ? ordersData : []))
      setReports(reportsData.labReports || reportsData.reports || (Array.isArray(reportsData) ? reportsData : []))
      const catalogList = catalogData.tests || catalogData.labTests || (Array.isArray(catalogData) ? catalogData : [])
      setCatalogCount(catalogList.length)
    } catch (err) {
      setError(err.message || 'Failed to load lab dashboard')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const stats = useMemo(() => {
    const ordered = orders.filter((o) => (o.status || 'Ordered') === 'Ordered').length
    const processing = orders.filter((o) =>
      ['Sample Collected', 'Processing', 'Result Entered', 'Verified'].includes(o.status)
    ).length
    const publishedOrders = orders.filter((o) => o.status === 'Published').length
    const publishedReports = reports.filter((r) => r.status === 'Published').length
    return {
      totalOrders: orders.length,
      ordered,
      processing,
      publishedOrders,
      publishedReports,
      catalogCount,
    }
  }, [orders, reports, catalogCount])

  const recentPending = useMemo(
    () => orders.filter((o) => o.status !== 'Published').slice(0, 6),
    [orders]
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0F766E] to-[#14B8A6] p-6 text-white shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">
            Laboratory Portal
          </p>
          <h1 className="mt-1 text-2xl font-bold">
            {currentUser?.name || 'Laboratory Technician'}
          </h1>
          <p className="mt-1 text-sm text-teal-50">
            Manage 6-stage sample pipeline, enter test parameters, and publish locked lab reports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate?.('lab-orders')}
            className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#0F766E] shadow-sm transition hover:bg-teal-50"
          >
            Open Test Orders
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('lab-results')}
            className="rounded-xl border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            Result Entry
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Test Orders</span>
            <ClipboardList className="h-4 w-4 text-[#0F766E]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{stats.totalOrders}</p>
          <p className="mt-1 text-xs text-slate-500">{stats.ordered} awaiting sample</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">In Pipeline</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{stats.processing}</p>
          <p className="mt-1 text-xs text-slate-500">Sample collected to verified</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Published Reports</span>
            <FileCheck2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{stats.publishedReports}</p>
          <p className="mt-1 text-xs text-slate-500">{stats.publishedOrders} orders completed</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Lab Test Catalog</span>
            <FlaskConical className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{stats.catalogCount}</p>
          <p className="mt-1 text-xs text-slate-500">Active diagnostic tests</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800">Pending Lab Queue</h2>
            <p className="text-xs text-slate-500">Orders that still need sample processing or result publish</p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading lab queue...</p>
        ) : recentPending.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            All test orders are published. No pending orders right now.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentPending.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {order.patientName}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({order.orderCode || order.id})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    Test: {order.testName} • Doctor: {order.doctorName || '—'}
                    {order.labName ? ` • Lab: ${order.labName}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${stageBadge(order.status)}`}>
                    {order.status || 'Ordered'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate?.('lab-results')}
                    className="rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0d655e]"
                  >
                    Enter Result
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function LabOrdersPipelinePage({ onNavigate }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterTab, setFilterTab] = useState('All')
  const [updatingId, setUpdatingId] = useState('')

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchTestOrders()
      setOrders(data.testOrders || data.orders || (Array.isArray(data) ? data : []))
    } catch (err) {
      setError(err.message || 'Failed to load test orders')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const handleStageUpdate = async (order, nextStage) => {
    if (order.status === 'Published') return
    setUpdatingId(order.id)
    setError('')
    try {
      const res = await updateTestOrder(order.id, { status: nextStage })
      const updated = res.testOrder || res.order || res
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)))
    } catch (err) {
      setError(err.message || 'Failed to update stage')
    } finally {
      setUpdatingId('')
    }
  }

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter((order) => {
      const st = order.status || 'Ordered'
      if (filterTab === 'Pending' && st !== 'Ordered') return false
      if (
        filterTab === 'In Process' &&
        !['Sample Collected', 'Processing', 'Result Entered', 'Verified'].includes(st)
      ) {
        return false
      }
      if (filterTab === 'Done' && st !== 'Published') return false
      if (!q) return true
      return (
        (order.patientName || '').toLowerCase().includes(q) ||
        (order.testName || '').toLowerCase().includes(q) ||
        (order.orderCode || '').toLowerCase().includes(q) ||
        (order.doctorName || '').toLowerCase().includes(q) ||
        (order.labName || '').toLowerCase().includes(q)
      )
    })
  }, [orders, search, filterTab])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Test Orders & 6-Stage Pipeline</h1>
          <p className="text-xs text-slate-500">
            Track Ordered → Sample Collected → Processing → Result Entered → Verified → Published
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('lab-results')}
            className="rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d655e]"
          >
            Go to Result Entry
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient, test, order code, doctor or lab..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#0F766E]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Pending', 'In Process', 'Done'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterTab(tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                filterTab === tab
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading test orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No matching test orders found.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const currentIdx = PIPELINE_STAGES.indexOf(order.status || 'Ordered')
            const isLocked = order.status === 'Published'
            const nextStage =
              currentIdx >= 0 && currentIdx < PIPELINE_STAGES.length - 1
                ? PIPELINE_STAGES[currentIdx + 1]
                : null

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                        {order.orderCode || order.id}
                      </span>
                      <h3 className="text-sm font-bold text-slate-800">{order.patientName}</h3>
                      {order.patientCode && (
                        <span className="text-xs text-slate-500">({order.patientCode})</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Test: <span className="font-semibold">{order.testName}</span> • Doctor:{' '}
                      {order.doctorName || '—'}
                      {order.labName ? ` • Referred Lab: ${order.labName}` : ''}
                    </p>
                    {order.notes && (
                      <p className="mt-1 text-xs text-slate-500">Notes: {order.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${stageBadge(order.status)}`}
                    >
                      {order.status || 'Ordered'}
                    </span>
                    {isLocked ? (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        <Lock className="h-3.5 w-3.5" />
                        Published (Locked)
                      </span>
                    ) : (
                      <>
                        <select
                          value={order.status || 'Ordered'}
                          disabled={updatingId === order.id}
                          onChange={(e) => handleStageUpdate(order, e.target.value)}
                          className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#0F766E]"
                        >
                          {PIPELINE_STAGES.map((stage) => (
                            <option key={stage} value={stage}>
                              {stage}
                            </option>
                          ))}
                        </select>
                        {nextStage && nextStage !== 'Published' && (
                          <button
                            type="button"
                            disabled={updatingId === order.id}
                            onClick={() => handleStageUpdate(order, nextStage)}
                            className="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E] hover:bg-teal-100 disabled:opacity-50"
                          >
                            Move to {nextStage}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onNavigate?.('lab-results')}
                          className="rounded-xl bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0d655e]"
                        >
                          Enter Result
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {PIPELINE_STAGES.map((stage, idx) => {
                    const done = currentIdx >= idx
                    return (
                      <div
                        key={stage}
                        className={`rounded-lg px-2 py-1 text-center text-[11px] font-medium ${
                          done
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-50 text-slate-400 border border-slate-100'
                        }`}
                      >
                        {stage}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

const emptyParamRow = () => ({
  parameter: '',
  value: '',
  unit: '',
  normalRange: '',
  status: 'Normal',
})

export function LabResultEntryPage({ onNavigate, currentUser }) {
  const [orders, setOrders] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [orderSearch, setOrderSearch] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState('')

  const [resultSummary, setResultSummary] = useState('Normal')
  const [remarks, setRemarks] = useState('')
  const [parameters, setParameters] = useState([emptyParamRow()])

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [ordersData, reportsData] = await Promise.all([
        fetchTestOrders(),
        fetchLabReports(),
      ])
      setOrders(ordersData.testOrders || ordersData.orders || (Array.isArray(ordersData) ? ordersData : []))
      setReports(reportsData.labReports || reportsData.reports || (Array.isArray(reportsData) ? reportsData : []))
    } catch (err) {
      setError(err.message || 'Failed to load pending orders')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  // Map orderId/orderCode -> existing report
  const reportByOrderKey = useMemo(() => {
    const map = new Map()
    reports.forEach((r) => {
      if (r.orderId) map.set(String(r.orderId), r)
      if (r.orderCode) map.set(String(r.orderCode), r)
    })
    return map
  }, [reports])

  // Strictly exclude Published orders / orders with Published report
  const pendingOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase()
    return orders.filter((o) => {
      const existing = reportByOrderKey.get(String(o.id)) || reportByOrderKey.get(String(o.orderCode))
      const isPublished =
        o.status === 'Published' ||
        o.hasPublishedReport === true ||
        existing?.status === 'Published'
      if (isPublished) return false
      if (!q) return true
      return (
        (o.patientName || '').toLowerCase().includes(q) ||
        (o.testName || '').toLowerCase().includes(q) ||
        (o.orderCode || '').toLowerCase().includes(q)
      )
    })
  }, [orders, reportByOrderKey, orderSearch])

  const selectedOrder = useMemo(
    () => pendingOrders.find((o) => o.id === selectedOrderId) || pendingOrders[0] || null,
    [pendingOrders, selectedOrderId]
  )

  const existingReport = useMemo(() => {
    if (!selectedOrder) return null
    return (
      reportByOrderKey.get(String(selectedOrder.id)) ||
      reportByOrderKey.get(String(selectedOrder.orderCode)) ||
      null
    )
  }, [selectedOrder, reportByOrderKey])

  useEffect(() => {
    if (!selectedOrder) return
    if (selectedOrderId !== selectedOrder.id) {
      setSelectedOrderId(selectedOrder.id)
    }
    if (existingReport) {
      setResultSummary(existingReport.resultSummary || 'Normal')
      setRemarks(existingReport.remarks || '')
      setParameters(
        Array.isArray(existingReport.parameters) && existingReport.parameters.length > 0
          ? existingReport.parameters
          : [emptyParamRow()]
      )
    } else {
      setResultSummary('Normal')
      setRemarks('')
      setParameters([emptyParamRow()])
    }
  }, [selectedOrder, selectedOrderId, existingReport])

  const isLocked = existingReport?.status === 'Published'

  const handleParamChange = (idx, field, val) => {
    setParameters((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    )
  }

  const handleAddRow = () => {
    setParameters((prev) => [...prev, emptyParamRow()])
  }

  const handleRemoveRow = (idx) => {
    setParameters((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))
  }

  const handleSave = async (targetStatus) => {
    if (!selectedOrder || isLocked) return
    const validParams = parameters.filter((p) => p.parameter.trim() || p.value.trim())
    if (targetStatus === 'Published' && validParams.length === 0) {
      setError('Please enter at least one test parameter before publishing the report.')
      return
    }
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const payload = {
        orderId: selectedOrder.id,
        orderCode: selectedOrder.orderCode,
        patientId: selectedOrder.patientId,
        patientCode: selectedOrder.patientCode,
        patientName: selectedOrder.patientName,
        doctorName: selectedOrder.doctorName,
        labName: selectedOrder.labName || '',
        technician:
          currentUser?.fullName ||
          currentUser?.name ||
          selectedOrder.labName ||
          'Lab Technician',
        testName: selectedOrder.testName,
        resultSummary,
        findings: remarks,
        remarks,
        parameters: validParams,
        status: targetStatus,
      }
      if (existingReport?.id) {
        await updateLabReport(existingReport.id, payload)
      } else {
        await createLabReport(payload)
      }
      await updateTestOrder(selectedOrder.id, {
        status: targetStatus === 'Published' ? 'Published' : 'Result Entered',
      })
      setSuccess(
        targetStatus === 'Published'
          ? `Report published & locked for ${selectedOrder.patientName}.`
          : `Draft saved for ${selectedOrder.patientName}.`
      )
      setSelectedOrderId('')
      await loadAll()
    } catch (err) {
      setError(err.message || 'Failed to save lab report')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Lab Result Entry & Publish</h1>
          <p className="text-xs text-slate-500">
            Only pending (unpublished) orders appear here. Published reports lock automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate?.('lab-reports')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          View Published Reports History
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search pending order..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-[#0F766E]"
            />
          </div>

          <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
            {loading ? (
              <p className="py-6 text-center text-xs text-slate-500">Loading pending orders...</p>
            ) : pendingOrders.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No pending orders left for result entry.
              </p>
            ) : (
              pendingOrders.map((order) => {
                const active = selectedOrder?.id === order.id
                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-[#0F766E] bg-teal-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F766E]">
                        {order.orderCode || order.id}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${stageBadge(order.status)}`}>
                        {order.status || 'Ordered'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{order.patientName}</p>
                    <p className="text-xs text-slate-500">{order.testName}</p>
                  </button>
                )
              })
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8">
          {!selectedOrder ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Select a pending order from the left list to enter test parameters.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#0F766E]">
                    {selectedOrder.orderCode || selectedOrder.id} • {selectedOrder.testName}
                  </p>
                  <h2 className="text-lg font-bold text-slate-800">{selectedOrder.patientName}</h2>
                  <p className="text-xs text-slate-500">
                    Doctor: {selectedOrder.doctorName || '—'}
                    {selectedOrder.labName ? ` • Lab: ${selectedOrder.labName}` : ''}
                  </p>
                </div>
                {isLocked && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                    <Lock className="h-4 w-4" />
                    Report Published & Locked
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Overall Result Summary
                  </label>
                  <select
                    value={resultSummary}
                    disabled={isLocked}
                    onChange={(e) => setResultSummary(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Abnormal">Abnormal</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Pathologist / Lab Remarks
                  </label>
                  <input
                    type="text"
                    value={remarks}
                    disabled={isLocked}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Optional clinical remarks..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0F766E]"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">Test Parameters</h3>
                  {!isLocked && (
                    <button
                      type="button"
                      onClick={handleAddRow}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-[#0F766E] hover:bg-teal-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Parameter
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {parameters.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3 sm:grid-cols-12"
                    >
                      <input
                        type="text"
                        value={row.parameter}
                        disabled={isLocked}
                        onChange={(e) => handleParamChange(idx, 'parameter', e.target.value)}
                        placeholder="Parameter (e.g. Hemoglobin)"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#0F766E] sm:col-span-3"
                      />
                      <input
                        type="text"
                        value={row.value}
                        disabled={isLocked}
                        onChange={(e) => handleParamChange(idx, 'value', e.target.value)}
                        placeholder="Value (e.g. 13.8)"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#0F766E] sm:col-span-2"
                      />
                      <input
                        type="text"
                        value={row.unit}
                        disabled={isLocked}
                        onChange={(e) => handleParamChange(idx, 'unit', e.target.value)}
                        placeholder="Unit (g/dL)"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#0F766E] sm:col-span-2"
                      />
                      <input
                        type="text"
                        value={row.normalRange}
                        disabled={isLocked}
                        onChange={(e) => handleParamChange(idx, 'normalRange', e.target.value)}
                        placeholder="Normal Range"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#0F766E] sm:col-span-2"
                      />
                      <select
                        value={row.status || 'Normal'}
                        disabled={isLocked}
                        onChange={(e) => handleParamChange(idx, 'status', e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-[#0F766E] sm:col-span-2"
                      >
                        <option value="Normal">Normal</option>
                        <option value="High">High</option>
                        <option value="Low">Low</option>
                        <option value="Abnormal">Abnormal</option>
                      </select>
                      <div className="flex items-center justify-end sm:col-span-1">
                        {!isLocked && (
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(idx)}
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                            title="Remove row"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {!isLocked && (
                <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('Draft')}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Save as Draft
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('Published')}
                    className="rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0d655e] disabled:opacity-50"
                  >
                    {saving ? 'Publishing...' : 'Publish & Lock Report'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
