import { useState } from 'react'
import { NavIcon } from '../common/DashboardIcons'
import { PatientSelect } from './PatientSelect'

const inputCls =
  'w-full rounded-[10px] border border-[#cde0db] bg-[#f8fbfa] px-3.5 py-2.5 text-[14px] text-[#0f172a] outline-none focus:border-[#00a878] focus:bg-white'

const EMPTY_PARAM = { parameter: '', result: '', normalRange: '' }

export function LabReportModal({
  report = null,
  patients = [],
  labTests = [],
  onClose,
  onSave,
}) {
  const isEdit = Boolean(report)
  const [form, setForm] = useState({
    patientName: report?.patientName || '',
    testName: report?.testName || labTests[0]?.name || '',
    technician: report?.technician || '',
    publishedDate:
      report?.publishedDate || new Date().toISOString().slice(0, 10),
    resultSummary: report?.resultSummary || 'Pending',
    status: report?.status || 'Draft',
    findings: report?.findings || '',
  })
  const [parameters, setParameters] = useState(
    report?.parameters?.length
      ? report.parameters.map((p) => ({ ...p }))
      : [{ ...EMPTY_PARAM }]
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const updateParam = (index, field, value) => {
    setParameters((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    )
  }

  const addParamRow = () => {
    setParameters((prev) => [...prev, { ...EMPTY_PARAM }])
  }

  const removeParamRow = (index) => {
    setParameters((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (
      !form.patientName.trim() ||
      !form.testName.trim() ||
      !form.technician.trim()
    ) {
      setError('Patient name, lab test, and technician are required.')
      return
    }

    const validParams = parameters
      .map((p) => ({
        parameter: p.parameter.trim(),
        result: p.result.trim(),
        normalRange: p.normalRange.trim(),
      }))
      .filter((p) => p.parameter && p.result && p.normalRange)

    setError('')
    setSaving(true)
    try {
      await onSave({
        patientName: form.patientName.trim(),
        testName: form.testName.trim(),
        technician: form.technician.trim(),
        publishedDate: form.publishedDate,
        resultSummary: form.resultSummary,
        status: form.status,
        findings: form.findings.trim(),
        parameters: validParams,
      })
    } catch (err) {
      setError(err.message || 'Failed to save lab report.')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 p-4 backdrop-blur-[2px]">
      <div className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-[16px] border border-[#e4efec] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#e4efec] px-6 py-4">
          <h3 className="text-[17px] font-bold text-[#0f172a]">
            {isEdit
              ? `Edit Lab Report (${report.reportCode})`
              : 'Create Lab Report'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            <NavIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#b91c1c]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Patient Name
              </label>
              <PatientSelect
                value={form.patientName}
                patients={patients}
                onChange={(val) => setForm((p) => ({ ...p, patientName: val }))}
                placeholder="e.g. Rajesh Verma"
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Lab Test
              </label>
              {labTests.length > 0 ? (
                <select
                  value={form.testName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, testName: e.target.value }))
                  }
                  className={inputCls}
                  required
                >
                  <option value="">Select lab test</option>
                  {labTests.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={form.testName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, testName: e.target.value }))
                  }
                  placeholder="e.g. Complete Blood Count"
                  className={inputCls}
                  required
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Technician
              </label>
              <input
                type="text"
                value={form.technician}
                onChange={(e) =>
                  setForm((p) => ({ ...p, technician: e.target.value }))
                }
                placeholder="e.g. Dr. Anjali Mehta"
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Date
              </label>
              <input
                type="date"
                value={form.publishedDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, publishedDate: e.target.value }))
                }
                className={inputCls}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Result Summary
              </label>
              <select
                value={form.resultSummary}
                onChange={(e) =>
                  setForm((p) => ({ ...p, resultSummary: e.target.value }))
                }
                className={inputCls}
              >
                <option value="Pending">Pending</option>
                <option value="Normal">Normal</option>
                <option value="Abnormal">Abnormal</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Report Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value }))
                }
                className={inputCls}
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-semibold text-[#334155]">
                Test Parameters
              </label>
              <button
                type="button"
                onClick={addParamRow}
                className="inline-flex items-center gap-1 rounded-lg bg-[#eaf7f3] px-2.5 py-1 text-[12px] font-semibold text-[#00a878] hover:bg-[#d7f0e8]"
              >
                <NavIcon name="plus" className="h-3.5 w-3.5" />
                Add Parameter
              </button>
            </div>

            <div className="space-y-2">
              {parameters.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-[10px] border border-[#e4efec] bg-[#f8fbfa] p-2.5 sm:grid-cols-[1.2fr_1fr_1fr_auto]"
                >
                  <input
                    type="text"
                    value={row.parameter}
                    onChange={(e) =>
                      updateParam(idx, 'parameter', e.target.value)
                    }
                    placeholder="Parameter (e.g. Hemoglobin)"
                    className="rounded-lg border border-[#cde0db] bg-white px-2.5 py-1.5 text-[13px] text-[#0f172a] outline-none focus:border-[#00a878]"
                  />
                  <input
                    type="text"
                    value={row.result}
                    onChange={(e) => updateParam(idx, 'result', e.target.value)}
                    placeholder="Result (e.g. 14.2 g/dL)"
                    className="rounded-lg border border-[#cde0db] bg-white px-2.5 py-1.5 text-[13px] text-[#0f172a] outline-none focus:border-[#00a878]"
                  />
                  <input
                    type="text"
                    value={row.normalRange}
                    onChange={(e) =>
                      updateParam(idx, 'normalRange', e.target.value)
                    }
                    placeholder="Normal (13.0 - 17.0)"
                    className="rounded-lg border border-[#cde0db] bg-white px-2.5 py-1.5 text-[13px] text-[#0f172a] outline-none focus:border-[#00a878]"
                  />
                  <button
                    type="button"
                    onClick={() => removeParamRow(idx)}
                    disabled={parameters.length === 1}
                    title="Remove parameter"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4efec] bg-white text-[#64748b] hover:border-[#ef4444] hover:text-[#ef4444] disabled:opacity-40"
                  >
                    <NavIcon name="trash" className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
              Findings &amp; Clinical Notes
            </label>
            <textarea
              rows={2}
              value={form.findings}
              onChange={(e) =>
                setForm((p) => ({ ...p, findings: e.target.value }))
              }
              placeholder="Summary of lab findings..."
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#e4efec] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-[10px] border border-[#e4efec] px-4 py-2 text-[14px] font-medium text-[#475569] hover:bg-[#f8fafc]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-[10px] bg-[#00a878] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#00946a] disabled:opacity-60"
            >
              {saving
                ? 'Saving...'
                : isEdit
                  ? 'Save Changes'
                  : 'Create Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
