import { useEffect, useState } from 'react'
import { NavIcon } from '../../components/common/DashboardIcons'
import ConfirmModal from '../../components/common/ConfirmModal'
import {
  fetchReportExports,
  generateReportExport,
  fetchReportExportById,
  deleteReportExport,
} from '../../api/reportExportApi'

const REPORT_TYPES = [
  { id: 'appointments', label: 'Appointments Summary', module: 'Appointments' },
  { id: 'patients', label: 'Patient Directory', module: 'Patients' },
  {
    id: 'consultations',
    label: 'Consultation Records',
    module: 'Consultations',
  },
  {
    id: 'prescriptions',
    label: 'Prescriptions Register',
    module: 'Prescriptions',
  },
  { id: 'test-orders', label: 'Lab Test Orders', module: 'Test Orders' },
  { id: 'lab-reports', label: 'Lab Reports', module: 'Lab Reports' },
  { id: 'doctors', label: 'Doctors Directory', module: 'Doctors' },
  { id: 'departments', label: 'Departments List', module: 'Departments' },
]

function formatColumnLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim()
}

function triggerFileDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function ReportsExportPage({ onNavigate }) {
  const [exportsList, setExportsList] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [loadingPreviewId, setLoadingPreviewId] = useState(null)
  const [error, setError] = useState('')
  const [reportType, setReportType] = useState(REPORT_TYPES[0].id)
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return d.toISOString().slice(0, 10)
  })
  const [toDate, setToDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  )
  const [format, setFormat] = useState('CSV')
  const [notice, setNotice] = useState('')
  const [previewReport, setPreviewReport] = useState(null)
  const [deletingExport, setDeletingExport] = useState(null)

  useEffect(() => {
    let active = true
    fetchReportExports()
      .then((res) => {
        if (!active) return
        setExportsList(res.exports || [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load recent exports.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleGenerate = async (e) => {
    e.preventDefault()
    setGenerating(true)
    setError('')
    try {
      const res = await generateReportExport({
        reportType,
        fromDate,
        toDate,
        format,
      })
      const item = res.exportItem
      const meta = {
        id: item.id,
        name: item.name,
        reportType: item.reportType,
        category: item.category,
        format: item.format,
        fromDate: item.fromDate,
        toDate: item.toDate,
        recordCount: item.recordCount,
        generatedBy: item.generatedBy,
        size: item.size,
        generatedAt: item.generatedAt,
      }
      setExportsList((prev) => [meta, ...prev])
      setPreviewReport(item)
      setNotice(
        `Report generated: ${item.name} (${item.recordCount} records)`
      )
    } catch (err) {
      setError(err.message || 'Failed to generate report.')
    } finally {
      setGenerating(false)
    }
  }

  const handlePreviewSaved = async (exp) => {
    setError('')
    setLoadingPreviewId(exp.id)
    try {
      const res = await fetchReportExportById(exp.id)
      setPreviewReport(res.exportItem)
    } catch (err) {
      setError(err.message || 'Failed to load report preview.')
    } finally {
      setLoadingPreviewId(null)
    }
  }

  const handleDownloadReport = (item) => {
    const mimeType =
      item.format === 'CSV' ? 'text/csv;charset=utf-8;' : 'application/json'
    triggerFileDownload(item.name, item.content, mimeType)
    setNotice(`Downloaded ${item.name}`)
  }

  const handleDownloadSaved = async (exp) => {
    setError('')
    try {
      const res = await fetchReportExportById(exp.id)
      handleDownloadReport(res.exportItem)
    } catch (err) {
      setError(err.message || 'Failed to download export.')
    }
  }

  const handleDelete = async () => {
    if (!deletingExport) return
    try {
      await deleteReportExport(deletingExport.id)
      setExportsList((prev) =>
        prev.filter((item) => item.id !== deletingExport.id)
      )
      if (previewReport?.id === deletingExport.id) {
        setPreviewReport(null)
      }
      setDeletingExport(null)
    } catch (err) {
      setError(err.message || 'Failed to delete export record.')
      setDeletingExport(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Reports &amp; Export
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
              Reports &amp; Export
            </span>
          </nav>
        </div>

        {notice && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3f7ef] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#059669]">
            ✓ {notice}
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]">
          {error}
        </div>
      )}

      {/* Custom Report Generator */}
      <form
        onSubmit={handleGenerate}
        className="rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]"
      >
        <div className="flex items-center gap-2 mb-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e4f7f1] text-[#0f766e]">
            <NavIcon name="bar-chart" className="h-4 w-4" />
          </span>
          <h2 className="text-[15px] font-bold text-[#0b1315]">
            Generate Custom Report
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
            >
              {REPORT_TYPES.map((rt) => (
                <option key={rt.id} value={rt.id}>
                  {rt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              Export Format
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="CSV">CSV (.csv)</option>
              <option value="JSON">JSON (.json)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={generating}
            className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] hover:from-[#009f72] hover:to-[#008c64] disabled:opacity-60 transition cursor-pointer"
          >
            {generating ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </form>

      {/* Generated Report Preview */}
      {previewReport && (
        <div className="rounded-2xl border border-[#cce8df] bg-white p-5 shadow-[0_4px_20px_rgba(0,168,120,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[16px] font-bold text-[#0b1315]">
                  Report Preview: {previewReport.name}
                </h2>
                <span className="rounded-full bg-[#e3f7ef] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#059669]">
                  {previewReport.recordCount} records
                </span>
                <span className="rounded-lg bg-[#eff8f5] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0f766e]">
                  {previewReport.format} · {previewReport.size}
                </span>
              </div>
              <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
                Category: {previewReport.category} · Date Range:{' '}
                {previewReport.fromDate} to {previewReport.toDate}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleDownloadReport(previewReport)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(0,168,120,0.22)] hover:from-[#009f72] hover:to-[#008c64] transition cursor-pointer"
              >
                Download {previewReport.format}
              </button>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                aria-label="Close preview"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e4efec] text-[#5c6d70] hover:bg-[#f4f9f7] transition cursor-pointer"
              >
                <NavIcon name="close" className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e8f1ee] max-h-[360px]">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead className="sticky top-0 bg-[#f4f9f7]">
                <tr className="border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d]">
                  {(previewReport.columns || []).map((col) => (
                    <th key={col} className="whitespace-nowrap py-2.5 px-3.5">
                      {formatColumnLabel(col)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef5f3] text-[13px]">
                {(previewReport.records || []).length === 0 ? (
                  <tr>
                    <td
                      colSpan={Math.max(previewReport.columns?.length || 1, 1)}
                      className="px-4 py-8 text-center text-[#5c6d70]"
                    >
                      No records found for this date range ({previewReport.fromDate} to{' '}
                      {previewReport.toDate}).
                    </td>
                  </tr>
                ) : (
                  previewReport.records.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#f9fdfc]">
                      {(previewReport.columns || []).map((col) => (
                        <td
                          key={col}
                          className="whitespace-nowrap py-2.5 px-3.5 text-[#1f2937]"
                        >
                          {row[col] !== '' && row[col] !== undefined
                            ? String(row[col])
                            : '—'}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Exports Table */}
      <div className="rounded-2xl border border-[#e4efec] bg-white p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        <h2 className="text-[15px] font-bold text-[#0b1315] mb-3.5">
          Recent Exports
        </h2>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[740px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12.5px] font-semibold text-[#2c3e3d]">
                <th className="whitespace-nowrap py-3 pl-4 pr-3">File Name</th>
                <th className="whitespace-nowrap py-3 px-3">Category</th>
                <th className="whitespace-nowrap py-3 px-3">Format</th>
                <th className="whitespace-nowrap py-3 px-3">Generated By</th>
                <th className="whitespace-nowrap py-3 px-3">Date</th>
                <th className="whitespace-nowrap py-3 px-3">Size</th>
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
                    Loading recent exports...
                  </td>
                </tr>
              ) : exportsList.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-[#5c6d70]"
                  >
                    No exports generated yet. Use the form above to generate a
                    report.
                  </td>
                </tr>
              ) : (
                exportsList.map((exp) => (
                  <tr
                    key={exp.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="whitespace-nowrap py-3.5 pl-4 pr-3 font-medium text-[#0b1315]">
                      {exp.name}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#374151]">
                      {exp.category}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3">
                      <span className="inline-flex whitespace-nowrap rounded-lg bg-[#eff8f5] px-2.5 py-0.5 text-[12px] font-semibold text-[#0f766e]">
                        {exp.format}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#4b5563]">
                      {exp.generatedBy}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#4b5563]">
                      {exp.generatedAt}
                    </td>
                    <td className="whitespace-nowrap py-3.5 px-3 text-[#4b5563]">
                      {exp.size}
                    </td>
                    <td className="whitespace-nowrap py-3.5 pl-3 pr-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handlePreviewSaved(exp)}
                          disabled={loadingPreviewId === exp.id}
                          title="Preview Report"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfece8] bg-white text-[#4b5563] hover:border-[#00a878] hover:text-[#00a878] disabled:opacity-50 transition cursor-pointer"
                        >
                          <NavIcon name="eye" className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadSaved(exp)}
                          className="whitespace-nowrap rounded-lg border border-[#dfece8] bg-[#f8fcfa] px-3 py-1 text-[12px] font-semibold text-[#00a878] hover:bg-[#eaf7f3] transition cursor-pointer"
                        >
                          Download
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingExport(exp)}
                          title="Delete Export"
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

      {deletingExport && (
        <ConfirmModal
          title="Delete Export Record"
          message={`Are you sure you want to delete ${deletingExport.name} from export history?`}
          confirmLabel="Delete"
          onCancel={() => setDeletingExport(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

export default ReportsExportPage
