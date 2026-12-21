import { useEffect, useMemo, useState } from 'react'
import { NavIcon } from '../../components/common/DashboardIcons'
import ConfirmModal from '../../components/common/ConfirmModal'
import TestOrderModal from '../../components/operations/TestOrderModal'
import {
  fetchTestOrders,
  createTestOrder,
  updateTestOrder,
  deleteTestOrder,
} from '../../api/testOrderApi'
import { fetchLabTests } from '../../api/labTestApi'
import { fetchDoctors } from '../../api/doctorApi'
import { fetchPatients } from '../../api/patientApi'

const NEXT_STAGE = {
  Requested: 'Accepted',
  Accepted: 'Sample Collected',
  'Sample Collected': 'Processing',
  Processing: 'Completed',
  Completed: 'Published',
}

const STATUS_BADGE = {
  Requested: 'bg-slate-100 text-slate-600',
  Accepted: 'bg-indigo-50 text-indigo-700',
  'Sample Collected': 'bg-sky-50 text-sky-700',
  Processing: 'bg-amber-50 text-amber-700',
  Completed: 'bg-teal-50 text-teal-700',
  Published: 'bg-[#e3f7ef] text-[#059669]',
}

const PRIORITY_BADGE = {
  Normal: 'bg-[#eff8f5] text-[#0f766e]',
  Urgent: 'bg-amber-50 text-amber-700',
  Stat: 'bg-rose-50 text-rose-600',
}

function TestOrdersPage({ onNavigate }) {
  const [orders, setOrders] = useState([])
  const [patients, setPatients] = useState([])
  const [labTests, setLabTests] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [modalMode, setModalMode] = useState(null)
  const [editingOrder, setEditingOrder] = useState(null)
  const [deletingOrder, setDeletingOrder] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchTestOrders(),
      fetchLabTests(),
      fetchDoctors(),
      fetchPatients().catch(() => ({ patients: [] })),
    ])
      .then(([ordRes, testRes, docRes, patRes]) => {
        if (!active) return
        setOrders(ordRes.testOrders || [])
        setLabTests(testRes.labTests || testRes.tests || [])
        setDoctors(docRes.doctors || [])
        setPatients(patRes.patients || [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load test orders.')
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
    return orders.filter((ord) => {
      const matchesStatus = statusFilter === 'All' || ord.status === statusFilter
      const matchesPriority =
        priorityFilter === 'All' || ord.priority === priorityFilter
      const matchesQuery =
        !q ||
        ord.orderCode?.toLowerCase().includes(q) ||
        ord.patientName?.toLowerCase().includes(q) ||
        ord.testName?.toLowerCase().includes(q)
      return matchesStatus && matchesPriority && matchesQuery
    })
  }, [orders, searchQuery, statusFilter, priorityFilter])

  const handleAdvanceStatus = async (ord) => {
    const next = NEXT_STAGE[ord.status]
    if (!next) return
    try {
      const res = await updateTestOrder(ord.id, { status: next })
      setOrders((prev) =>
        prev.map((item) => (item.id === ord.id ? res.testOrder : item))
      )
    } catch (err) {
      setError(err.message || 'Failed to advance test order stage.')
    }
  }

  const handleSave = async (payload) => {
    if (modalMode === 'edit' && editingOrder) {
      const res = await updateTestOrder(editingOrder.id, payload)
      setOrders((prev) =>
        prev.map((item) =>
          item.id === editingOrder.id ? res.testOrder : item
        )
      )
    } else {
      const res = await createTestOrder(payload)
      setOrders((prev) => [res.testOrder, ...prev])
    }
    setModalMode(null)
    setEditingOrder(null)
  }

  const handleDelete = async () => {
    if (!deletingOrder) return
    try {
      await deleteTestOrder(deletingOrder.id)
      setOrders((prev) =>
        prev.filter((item) => item.id !== deletingOrder.id)
      )
      setDeletingOrder(null)
    } catch (err) {
      setError(err.message || 'Failed to delete test order.')
      setDeletingOrder(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Test Orders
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
            <span className="font-medium text-[#2c3e3d]">Test Orders</span>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingOrder(null)
            setModalMode('add')
          }}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Create Test Order</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 w-full lg:w-72 focus-within:border-[#00a878] focus-within:bg-white transition">
            <NavIcon name="search" className="h-4 w-4 shrink-0 text-[#6b7c80]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order ID, Patient or Test..."
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative w-full sm:w-40">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Priorities</option>
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent</option>
                <option value="Stat">Stat</option>
              </select>
              <NavIcon
                name="chevron-down"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
              />
            </div>

            <div className="relative w-full sm:w-44">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Stages</option>
                <option value="Requested">Requested</option>
                <option value="Accepted">Accepted</option>
                <option value="Sample Collected">Sample Collected</option>
                <option value="Processing">Processing</option>
                <option value="Completed">Completed</option>
                <option value="Published">Published</option>
              </select>
              <NavIcon
                name="chevron-down"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[860px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12.5px] font-semibold text-[#2c3e3d]">
                <th className="whitespace-nowrap py-3 pl-4 pr-3">Order ID</th>
                <th className="whitespace-nowrap py-3 px-3">Patient</th>
                <th className="whitespace-nowrap py-3 px-3">Lab Test</th>
                <th className="whitespace-nowrap py-3 px-3">Ordered By</th>
                <th className="whitespace-nowrap py-3 px-3">Date</th>
                <th className="whitespace-nowrap py-3 px-3">Priority</th>
                <th className="whitespace-nowrap py-3 px-3">Pipeline Stage</th>
                <th className="whitespace-nowrap py-3 pl-3 pr-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13.5px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-[#5c6d70]"
                  >
                    Loading test orders...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-[#5c6d70]"
                  >
                    No test orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((ord) => {
                  const nextStage = NEXT_STAGE[ord.status]
                  return (
                    <tr
                      key={ord.id}
                      className="hover:bg-[#f9fdfc] transition-colors"
                    >
                      <td className="whitespace-nowrap py-3.5 pl-4 pr-3 font-semibold text-[#0f766e]">
                        {ord.orderCode}
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3 font-medium text-[#0b1315]">
                        {ord.patientName}
                      </td>
                      <td className="py-3.5 px-3 text-[#374151]">
                        {ord.testName}
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3 text-[#4b5563]">
                        {ord.doctorName}
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3 text-[#4b5563]">
                        {ord.orderDate}
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-lg px-2.5 py-0.5 text-[12px] font-semibold ${
                            PRIORITY_BADGE[ord.priority] ??
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ord.priority}
                        </span>
                      </td>
                      <td className="whitespace-nowrap py-3.5 px-3">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-0.5 text-[12px] font-semibold ${
                            STATUS_BADGE[ord.status] ??
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap py-3.5 pl-3 pr-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {nextStage ? (
                            <button
                              type="button"
                              onClick={() => handleAdvanceStatus(ord)}
                              className="whitespace-nowrap rounded-lg border border-[#dfece8] bg-[#f8fcfa] px-2.5 py-1 text-[12px] font-semibold text-[#00a878] hover:bg-[#eaf7f3] transition cursor-pointer"
                            >
                              → {nextStage}
                            </button>
                          ) : (
                            <span className="whitespace-nowrap px-2 text-[12px] font-semibold text-[#059669]">
                              ✓ Published
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingOrder(ord)
                              setModalMode('edit')
                            }}
                            title="Edit Order"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfece8] bg-white text-[#4b5563] hover:border-[#00a878] hover:text-[#00a878] transition cursor-pointer"
                          >
                            <NavIcon name="pencil" className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingOrder(ord)}
                            title="Delete Order"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfece8] bg-white text-[#4b5563] hover:border-[#ef4444] hover:text-[#ef4444] transition cursor-pointer"
                          >
                            <NavIcon name="trash" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalMode && (
        <TestOrderModal
          order={modalMode === 'edit' ? editingOrder : null}
          patients={patients}
          labTests={labTests}
          doctors={doctors}
          onClose={() => {
            setModalMode(null)
            setEditingOrder(null)
          }}
          onSave={handleSave}
        />
      )}

      {deletingOrder && (
        <ConfirmModal
          title="Delete Test Order"
          message={`Are you sure you want to delete test order ${deletingOrder.orderCode} for ${deletingOrder.patientName}? This action cannot be undone.`}
          confirmLabel="Delete"
          onCancel={() => setDeletingOrder(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

export default TestOrdersPage
