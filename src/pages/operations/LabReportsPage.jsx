import { useEffect, useMemo, useState } from 'react'
import { NavIcon } from '../../components/common/DashboardIcons'
import ConfirmModal from '../../components/common/ConfirmModal'
import SlipFrame from '../../components/common/SlipFrame'
import { LabReportModal } from '../../components/operations/LabReportModal'
import {
  fetchLabReports,
  createLabReport,
  updateLabReport,
  deleteLabReport,
} from '../../api/labReportApi'
import { fetchLabTests } from '../../api/labTestApi'
import { fetchPatients } from '../../api/patientApi'
import { printSlipDocument } from '../../utils/printDocument'

function LabReportsPage({ onNavigate }) {
  const [reports, setReports] = useState([])
  const [patients, setPatients] = useState([])
  const [labTests, setLabTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedReport, setSelectedReport] = useState(null)
  const [editingDraft, setEditingDraft] = useState(null)
  const [draftResultSummary, setDraftResultSummary] = useState('Normal')
  const [draftFindings, setDraftFindings] = useState('')
  const [draftFileName, setDraftFileName] = useState('')
  const [publishing, setPublishing] = useState(false)
  const [modalMode, setModalMode] = useState(null)
  const [editingReport, setEditingReport] = useState(null)
  const [deletingReport, setDeletingReport] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchLabReports(),
      fetchLabTests(),
      fetchPatients().catch(() => ({ patients: [] })),
    ])
      .then(([rptRes, testRes, patRes]) => {
        if (!active) return
        setReports(rptRes.labReports || [])
        setLabTests(testRes.labTests || testRes.tests || [])
        setPatients(patRes.patients || [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load lab reports.')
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
    return reports.filter((rpt) => {
      const matchesStatus = statusFilter === 'All' || rpt.status === statusFilter
      const matchesQuery =
        !q ||
        rpt.reportCode?.toLowerCase().includes(q) ||
        rpt.patientName?.toLowerCase().includes(q) ||
        rpt.testName?.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [reports, searchQuery, statusFilter])

  const openPublishModal = (rpt) => {
    setEditingDraft(rpt)
    setDraftResultSummary(
      rpt.resultSummary === 'Abnormal' ? 'Abnormal' : 'Normal'
    )
    setDraftFindings(rpt.findings || '')
    setDraftFileName(rpt.fileName || '')
  }

  const handleConfirmPublish = async (e) => {
    e.preventDefault()
    if (!editingDraft) return
    setPublishing(true)
    try {
      const res = await updateLabReport(editingDraft.id, {
        status: 'Published',
        resultSummary: draftResultSummary,
        findings: draftFindings.trim() || editingDraft.findings,
        fileName: draftFileName,
      })
      setReports((prev) =>
        prev.map((rpt) =>
          rpt.id === editingDraft.id ? res.labReport : rpt
        )
      )
      setEditingDraft(null)
    } catch (err) {
      setError(err.message || 'Failed to publish lab report.')
    } finally {
      setPublishing(false)
    }
  }

  const handleSave = async (payload) => {
    if (modalMode === 'edit' && editingReport) {
      const res = await updateLabReport(editingReport.id, payload)
      setReports((prev) =>
        prev.map((item) =>
          item.id === editingReport.id ? res.labReport : item
        )
      )
    } else {
      const res = await createLabReport(payload)
      setReports((prev) => [res.labReport, ...prev])
    }
    setModalMode(null)
    setEditingReport(null)
  }

  const handleDelete = async () => {
    if (!deletingReport) return
    try {
      await deleteLabReport(deletingReport.id)
      setReports((prev) =>
        prev.filter((item) => item.id !== deletingReport.id)
      )
      setDeletingReport(null)
    } catch (err) {
      setError(err.message || 'Failed to delete lab report.')
      setDeletingReport(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Lab Reports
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
            <span className="font-medium text-[#2c3e3d]">Lab Reports</span>
          </nav>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingReport(null)
            setModalMode('add')
          }}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] transition cursor-pointer"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          <span>Add Lab Report</span>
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
              placeholder="Search Report, Patient or Test..."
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
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
            <NavIcon
              name="chevron-down"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[920px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] whitespace-nowrap">
                <th className="py-3 pl-4 pr-3">Report ID</th>
                <th className="py-3 px-3">Patient</th>
                <th className="py-3 px-3">Lab Test</th>
                <th className="py-3 px-3">Technician</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Result</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-[#5c6d70]"
                  >
                    Loading lab reports...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-[#5c6d70]"
                  >
                    No lab reports found.
                  </td>
                </tr>
              ) : (
                filtered.map((rpt) => (
                  <tr
                    key={rpt.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-3 font-semibold text-[#0f766e] whitespace-nowrap">
                      {rpt.reportCode}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-[#0b1315] whitespace-nowrap">
                      {rpt.patientName}
                    </td>
                    <td className="py-3.5 px-3 text-[#374151] whitespace-nowrap">
                      {rpt.testName}
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {rpt.technician}
                    </td>
                    <td className="py-3.5 px-3 text-[#4b5563] whitespace-nowrap">
                      {rpt.publishedDate}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-lg px-2.5 py-0.5 text-[12px] font-semibold whitespace-nowrap ${
                          rpt.resultSummary === 'Abnormal'
                            ? 'bg-rose-50 text-rose-600'
                            : rpt.resultSummary === 'Normal'
                              ? 'bg-[#e3f7ef] text-[#059669]'
                              : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {rpt.resultSummary}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-3 py-0.5 text-[12px] font-semibold whitespace-nowrap ${
                          rpt.status === 'Published'
                            ? 'bg-[#e3f7ef] text-[#059669]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {rpt.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 pr-4 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedReport(rpt)}
                          className="rounded-lg border border-[#dfece8] bg-[#f8fcfa] px-2.5 py-1 text-[12px] font-semibold text-[#00a878] hover:bg-[#eaf7f3] transition cursor-pointer whitespace-nowrap"
                        >
                          View
                        </button>
                        {rpt.status === 'Draft' && (
                          <button
                            type="button"
                            onClick={() => openPublishModal(rpt)}
                            className="rounded-lg bg-[#00a878] px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-[#009368] transition cursor-pointer whitespace-nowrap"
                          >
                            Enter &amp; Publish
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingReport(rpt)
                            setModalMode('edit')
                          }}
                          title="Edit Report"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfece8] bg-white text-[#4b5563] hover:border-[#00a878] hover:text-[#00a878] transition cursor-pointer"
                        >
                          <NavIcon name="pencil" className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingReport(rpt)}
                          title="Delete Report"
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

      {/* View & A4 Print Lab Report Slip Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-xl rounded-2xl border border-[#dfeeea] bg-[#f8fcfa] p-5 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
            <div className="flex items-center justify-end mb-2">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-white transition cursor-pointer"
              >
                <NavIcon name="close" className="h-4 w-4" />
              </button>
            </div>

            <SlipFrame title="Lab Test Report" subtitle="Laboratory">
              <div className="space-y-1 text-[13px] mb-4">
                <div className="flex">
                  <span className="w-20 shrink-0 font-bold text-[#0b1315]">
                    Patient:
                  </span>
                  <span className="text-[#1f2937]">
                    {selectedReport.patientName}
                  </span>
                </div>
                <div className="flex">
                  <span className="w-20 shrink-0 font-bold text-[#0b1315]">
                    Test:
                  </span>
                  <span className="text-[#1f2937]">
                    {selectedReport.testName}
                  </span>
                </div>
                <div className="flex">
                  <span className="w-20 shrink-0 font-bold text-[#0b1315]">
                    Date:
                  </span>
                  <span className="text-[#1f2937]">
                    {selectedReport.publishedDate}
                  </span>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#dfeeea]">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-[#eaf7f4] text-[#0b1315] font-bold">
                      <th className="py-2.5 px-3 border-b border-[#dfeeea]">
                        Parameter
                      </th>
                      <th className="py-2.5 px-3 border-b border-[#dfeeea]">
                        Result
                      </th>
                      <th className="py-2.5 px-3 border-b border-[#dfeeea]">
                        Normal Range
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef5f3] bg-white">
                    {(selectedReport.parameters ?? []).length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="py-4 px-3 text-center text-[#64748b]"
                        >
                          {selectedReport.findings || 'No parameters recorded.'}
                        </td>
                      </tr>
                    ) : (
                      selectedReport.parameters.map((row, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 font-medium text-[#0b1315]">
                            {row.parameter}
                          </td>
                          <td className="py-2.5 px-3 text-[#1f2937]">
                            {row.result}
                          </td>
                          <td className="py-2.5 px-3 text-[#4b5563]">
                            {row.normalRange}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-[11.5px] text-[#6b7c80]">
                  Verified by: {selectedReport.technician}
                </span>
                <span
                  className={`rounded-full px-3.5 py-1 text-[12px] font-bold ${
                    selectedReport.resultSummary === 'Abnormal'
                      ? 'bg-rose-50 text-rose-600'
                      : selectedReport.resultSummary === 'Normal'
                        ? 'bg-[#e3f7ef] text-[#059669]'
                        : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {selectedReport.resultSummary}
                </span>
              </div>
            </SlipFrame>

            <div className="mt-4 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] transition cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const rowsHtml = (selectedReport.parameters ?? [])
                    .map(
                      (row) =>
                        `<tr><td>${row.parameter}</td><td>${row.result}</td><td>${row.normalRange}</td></tr>`
                    )
                    .join('')
                  const badgeClass =
                    selectedReport.resultSummary === 'Abnormal'
                      ? 'badge-abnormal'
                      : 'badge-normal'

                  printSlipDocument({
                    slipTitle: 'Lab Test Report',
                    subtitle: 'Laboratory',
                    bodyHtml: `
                      <div class="body">
                        <div class="kv-row"><span class="kv-label">Patient:</span><span class="kv-val">${selectedReport.patientName}</span></div>
                        <div class="kv-row"><span class="kv-label">Test:</span><span class="kv-val">${selectedReport.testName}</span></div>
                        <div class="kv-row"><span class="kv-label">Date:</span><span class="kv-val">${selectedReport.publishedDate}</span></div>
                        <table>
                          <thead><tr><th>Parameter</th><th>Result</th><th>Normal Range</th></tr></thead>
                          <tbody>${rowsHtml}</tbody>
                        </table>
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;">
                          <span style="font-size:12px;color:#5c6d70;">Verified by: ${selectedReport.technician}</span>
                          <span class="badge ${badgeClass}">${selectedReport.resultSummary}</span>
                        </div>
                      </div>
                    `,
                  })
                }}
                className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] cursor-pointer"
              >
                Print A4 Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enter Result & Publish Modal */}
      {editingDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
            <div className="flex items-center justify-between pb-4 border-b border-[#eef5f3]">
              <div>
                <h2 className="text-[18px] font-bold text-[#0b1315]">
                  Publish Lab Report
                </h2>
                <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
                  {editingDraft.reportCode} · {editingDraft.patientName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingDraft(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-[#f0f7f5] transition cursor-pointer"
              >
                <NavIcon name="close" className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmPublish} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                  Result Summary
                </label>
                <select
                  value={draftResultSummary}
                  onChange={(e) => setDraftResultSummary(e.target.value)}
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
                >
                  <option value="Normal">Normal</option>
                  <option value="Abnormal">Abnormal</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                  Result Values &amp; Findings
                </label>
                <textarea
                  rows={3}
                  required
                  value={draftFindings}
                  onChange={(e) => setDraftFindings(e.target.value)}
                  className="w-full resize-none rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                  Attach Report PDF / Image (Optional)
                </label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) =>
                    setDraftFileName(e.target.files?.[0]?.name ?? '')
                  }
                  className="w-full text-[12.5px] text-[#4b5563] file:mr-3 file:rounded-lg file:border-0 file:bg-[#e4f7f1] file:px-3 file:py-1.5 file:text-[12px] file:font-semibold file:text-[#0f766e] hover:file:bg-[#d1f2e5] cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingDraft(null)}
                  disabled={publishing}
                  className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={publishing}
                  className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] disabled:opacity-60 cursor-pointer"
                >
                  {publishing ? 'Publishing...' : 'Publish Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalMode && (
        <LabReportModal
          report={modalMode === 'edit' ? editingReport : null}
          patients={patients}
          labTests={labTests}
          onClose={() => {
            setModalMode(null)
            setEditingReport(null)
          }}
          onSave={handleSave}
        />
      )}

      {deletingReport && (
        <ConfirmModal
          title="Delete Lab Report"
          message={`Are you sure you want to delete lab report ${deletingReport.reportCode} for ${deletingReport.patientName}? This action cannot be undone.`}
          confirmLabel="Delete"
          onCancel={() => setDeletingReport(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

export default LabReportsPage
