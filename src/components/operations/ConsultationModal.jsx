import { useState } from 'react'
import { NavIcon } from '../common/DashboardIcons'
import { PatientSelect } from './PatientSelect'

const inputCls =
  'w-full rounded-[10px] border border-[#cde0db] bg-[#f8fbfa] px-3.5 py-2.5 text-[14px] text-[#0f172a] outline-none focus:border-[#00a878] focus:bg-white'

export function ConsultationModal({
  consultation,
  patients = [],
  doctors = [],
  departments = [],
  onClose,
  onSave,
}) {
  const isEdit = Boolean(consultation)
  const [form, setForm] = useState({
    patientName: consultation?.patientName || '',
    doctorName: consultation?.doctorName || doctors[0]?.name || '',
    department: consultation?.department || departments[0]?.name || '',
    date: consultation?.date || new Date().toISOString().slice(0, 10),
    diagnosis: consultation?.diagnosis || '',
    vitals: consultation?.vitals || 'BP: 120/80 mmHg | Pulse: 76 bpm',
    notes: consultation?.notes || '',
    status: consultation?.status || 'Completed',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleDoctorChange = (doctorName) => {
    const matched = doctors.find((d) => d.name === doctorName)
    setForm((prev) => ({
      ...prev,
      doctorName,
      department: matched?.department || prev.department,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (
      !form.patientName.trim() ||
      !form.doctorName.trim() ||
      !form.department.trim() ||
      !form.diagnosis.trim()
    ) {
      setError('Patient name, doctor, department, and diagnosis are required.')
      return
    }
    setError('')
    setSaving(true)
    try {
      await onSave({
        patientName: form.patientName.trim(),
        doctorName: form.doctorName.trim(),
        department: form.department.trim(),
        date: form.date,
        diagnosis: form.diagnosis.trim(),
        vitals: form.vitals.trim(),
        notes: form.notes.trim(),
        status: form.status,
      })
    } catch (err) {
      setError(err.message || 'Failed to save consultation record.')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-[540px] rounded-[16px] border border-[#e4efec] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#e4efec] px-6 py-4">
          <h3 className="text-[17px] font-bold text-[#0f172a]">
            {isEdit
              ? `Edit Consultation (${consultation.code})`
              : 'Add Consultation Record'}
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
                Consultation Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, date: e.target.value }))
                }
                className={inputCls}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Doctor
              </label>
              {doctors.length > 0 ? (
                <select
                  value={form.doctorName}
                  onChange={(e) => handleDoctorChange(e.target.value)}
                  className={inputCls}
                  required
                >
                  <option value="">Select doctor</option>
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.name}>
                      {doc.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={form.doctorName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, doctorName: e.target.value }))
                  }
                  placeholder="Doctor name"
                  className={inputCls}
                  required
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Department
              </label>
              {departments.length > 0 ? (
                <select
                  value={form.department}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, department: e.target.value }))
                  }
                  className={inputCls}
                  required
                >
                  <option value="">Select department</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, department: e.target.value }))
                  }
                  placeholder="Department"
                  className={inputCls}
                  required
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Diagnosis
              </label>
              <input
                type="text"
                value={form.diagnosis}
                onChange={(e) =>
                  setForm((p) => ({ ...p, diagnosis: e.target.value }))
                }
                placeholder="e.g. Viral Fever"
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value }))
                }
                className={inputCls}
              >
                <option value="Completed">Completed</option>
                <option value="Follow-up Due">Follow-up Due</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
              Vitals Summary
            </label>
            <input
              type="text"
              value={form.vitals}
              onChange={(e) =>
                setForm((p) => ({ ...p, vitals: e.target.value }))
              }
              placeholder="e.g. BP: 120/80 mmHg | Pulse: 76 bpm"
              className={inputCls}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
              Doctor Notes & Prescription
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) =>
                setForm((p) => ({ ...p, notes: e.target.value }))
              }
              placeholder="Enter clinical notes, prescription, or follow-up instructions..."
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
                  : 'Create Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
