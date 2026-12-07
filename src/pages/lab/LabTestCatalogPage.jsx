import { useEffect, useMemo, useState } from 'react'
import {
  createLabTest,
  deleteLabTest,
  fetchLabTests,
  toggleLabTestStatus,
  updateLabTest,
} from '../../api/labTestApi'
import ConfirmModal from '../../components/common/ConfirmModal'
import { NavIcon } from '../../components/common/DashboardIcons'
import LabTestModal from '../../components/lab/LabTestModal'
import DetailViewModal from '../../components/operations/DetailViewModal'
import { LAB_TEST_CATEGORIES } from '../../constants/labTestOptions'

const ITEMS_PER_PAGE = 5

function LabTestCatalogPage({ onNavigate }) {
  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTest, setEditingTest] = useState(null)
  const [deletingTest, setDeletingTest] = useState(null)
  const [viewingTest, setViewingTest] = useState(null)

  useEffect(() => {
    let active = true
    fetchLabTests()
      .then((res) => {
        if (!active) return
        setTests(res.tests ?? [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load lab tests.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredTests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return tests.filter((test) => {
      const matchesCategory =
        categoryFilter === 'All' || test.category === categoryFilter
      const matchesStatus =
        statusFilter === 'All' || test.status === statusFilter
      const matchesQuery =
        !query ||
        test.name.toLowerCase().includes(query) ||
        test.code.toLowerCase().includes(query) ||
        test.category.toLowerCase().includes(query) ||
        test.sampleType.toLowerCase().includes(query)
      return matchesCategory && matchesStatus && matchesQuery
    })
  }, [tests, searchQuery, categoryFilter, statusFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTests.length / ITEMS_PER_PAGE),
  )
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE
  const paginatedTests = filteredTests.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  )

  const handleOpenAdd = () => {
    setEditingTest(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (test) => {
    setEditingTest(test)
    setIsModalOpen(true)
  }

  const handleSaveTest = async (payload) => {
    if (payload.id) {
      const res = await updateLabTest(payload.id, payload)
      setTests((prev) =>
        prev.map((t) => (t.id === payload.id ? res.test : t)),
      )
    } else {
      const res = await createLabTest(payload)
      setTests((prev) => [res.test, ...prev])
      setCurrentPage(1)
    }
    setIsModalOpen(false)
    setEditingTest(null)
  }

  const handleConfirmDelete = async () => {
    if (!deletingTest) return
    const targetId = deletingTest.id
    try {
      await deleteLabTest(targetId)
      setTests((prev) => prev.filter((t) => t.id !== targetId))
      setDeletingTest(null)
    } catch (err) {
      setError(err.message || 'Failed to delete lab test.')
      setDeletingTest(null)
    }
  }

  const handleToggleStatus = async (id) => {
    try {
      const res = await toggleLabTestStatus(id)
      setTests((prev) => prev.map((t) => (t.id === id ? res.test : t)))
    } catch (err) {
      setError(err.message || 'Failed to update lab test status.')
    }
  }

  const showingFrom = filteredTests.length === 0 ? 0 : startIndex + 1
  const showingTo = Math.min(startIndex + ITEMS_PER_PAGE, filteredTests.length)

  return (
    <div className="space-y-5">
      {/* Page Header & Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Lab Test Catalog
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
            <span className="font-medium text-[#2c3e3d]">
              Lab Test Catalog
            </span>
          </nav>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] active:scale-[0.99] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Add Test</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium text-rose-700 flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Table Card */}
      <div className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        {/* Search & Filter Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 w-full lg:w-72 focus-within:border-[#00a878] focus-within:bg-white transition">
            <NavIcon
              name="search"
              className="h-4 w-4 shrink-0 text-[#6b7c80]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search Test..."
              aria-label="Search Test"
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-44">
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value)
                  setCurrentPage(1)
                }}
                aria-label="Filter by category"
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                {LAB_TEST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <NavIcon
                name="chevron-down"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
              />
            </div>

            <div className="relative w-full sm:w-40">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                aria-label="Filter by status"
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <NavIcon
                name="chevron-down"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[960px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] whitespace-nowrap">
                <th className="py-3 pl-4 pr-2 w-10">#</th>
                <th className="py-3 px-2.5">Test Name</th>
                <th className="py-3 px-2.5">Code</th>
                <th className="py-3 px-2.5">Category</th>
                <th className="py-3 px-2.5">Price</th>
                <th className="py-3 px-2.5">Turnaround</th>
                <th className="py-3 px-2.5">Sample Type</th>
                <th className="py-3 px-2.5">Normal Range</th>
                <th className="py-3 px-2.5">Status</th>
                <th className="py-3 pl-2.5 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    Loading lab tests...
                  </td>
                </tr>
              ) : paginatedTests.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    No lab tests found matching your criteria.
                  </td>
                </tr>
              ) : (
                paginatedTests.map((test, index) => (
                  <tr
                    key={test.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-2 font-semibold text-[#374151] whitespace-nowrap">
                      {startIndex + index + 1}
                    </td>
                    <td className="py-3.5 px-2.5 font-medium text-[#0b1315] whitespace-nowrap">
                      {test.name}
                    </td>
                    <td className="py-3.5 px-2.5 font-medium text-[#4b5563] whitespace-nowrap">
                      {test.code}
                    </td>
                    <td className="py-3.5 px-2.5 text-[#374151] whitespace-nowrap">
                      {test.category}
                    </td>
                    <td className="py-3.5 px-2.5 font-semibold text-[#0b1315] whitespace-nowrap">
                      ₹{test.price}
                    </td>
                    <td className="py-3.5 px-2.5 text-[#4b5563] whitespace-nowrap">
                      {test.turnaround}
                    </td>
                    <td className="py-3.5 px-2.5 text-[#4b5563] whitespace-nowrap">
                      {test.sampleType}
                    </td>
                    <td className="py-3.5 px-2.5 text-[12.5px] text-[#4b5563] whitespace-nowrap">
                      {test.normalRange ?? 'Standard'}
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(test.id)}
                        title="Click to toggle status"
                        className={`inline-flex items-center rounded-full px-3 py-0.5 text-[12px] font-semibold transition cursor-pointer ${
                          test.status === 'Active'
                            ? 'bg-[#e3f7ef] text-[#059669] hover:bg-[#d1f2e5]'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {test.status}
                      </button>
                    </td>
                    <td className="py-3.5 pl-2.5 pr-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingTest(test)}
                          aria-label={`View ${test.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#0f766e] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="eye" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(test)}
                          aria-label={`Edit ${test.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#00a878] hover:bg-[#e4f7f1] transition cursor-pointer"
                        >
                          <NavIcon name="pencil" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingTest(test)}
                          aria-label={`Delete ${test.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#ef4444] hover:bg-rose-50 transition cursor-pointer"
                        >
                          <NavIcon name="trash" className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-[#5c6d70]">
            Showing {showingFrom}-{showingTo} of {filteredTests.length} entries
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2eeeb] bg-white text-[#4b5563] hover:bg-[#f4f9f7] disabled:opacity-45 disabled:pointer-events-none transition cursor-pointer"
            >
              <NavIcon name="chevron-left" className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`flex h-8 min-w-[32px] items-center justify-center rounded-lg px-2 text-[12.5px] font-semibold transition cursor-pointer ${
                    page === safePage
                      ? 'bg-[#00a878] text-white shadow-[0_4px_10px_rgba(0,168,120,0.25)]'
                      : 'border border-[#e2eeeb] bg-white text-[#374151] hover:bg-[#f4f9f7]'
                  }`}
                >
                  {page}
                </button>
              ),
            )}

            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2eeeb] bg-white text-[#4b5563] hover:bg-[#f4f9f7] disabled:opacity-45 disabled:pointer-events-none transition cursor-pointer"
            >
              <NavIcon name="chevron-right" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Lab Test Modal */}
      {isModalOpen && (
        <LabTestModal
          key={editingTest?.id ?? 'new'}
          initialData={editingTest}
          existingCodes={tests.map((t) => t.code)}
          onClose={() => {
            setIsModalOpen(false)
            setEditingTest(null)
          }}
          onSave={handleSaveTest}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingTest && (
        <ConfirmModal
          title="Delete Lab Test"
          message={`Are you sure you want to remove "${deletingTest.name}" (${deletingTest.code}) from the lab test catalog?`}
          confirmLabel="Yes, Delete"
          onCancel={() => setDeletingTest(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {viewingTest && (
        <DetailViewModal
          title={viewingTest.name}
          subtitle={`${viewingTest.code} · ${viewingTest.category}`}
          onClose={() => setViewingTest(null)}
        >
          <div className="grid grid-cols-2 gap-3 text-[13px] rounded-xl bg-[#f4f9f7] p-4 border border-[#e4efec]">
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Price</p>
              <p className="font-semibold text-[#0b1315]">₹{viewingTest.price}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Turnaround Time</p>
              <p className="font-semibold text-[#0b1315]">{viewingTest.turnaround}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Sample Type</p>
              <p className="font-semibold text-[#0b1315]">{viewingTest.sampleType}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Status</p>
              <p className="font-semibold text-[#059669]">{viewingTest.status}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[11px] font-bold uppercase text-[#5c6d70]">Normal Reference Range</p>
              <p className="font-semibold text-[#0b1315]">{viewingTest.normalRange ?? 'Standard'}</p>
            </div>
          </div>
        </DetailViewModal>
      )}
    </div>
  )
}

export default LabTestCatalogPage
