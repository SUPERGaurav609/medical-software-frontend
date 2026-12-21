import { useState } from 'react'
import { NavIcon } from '../common/DashboardIcons'
import { PatientSelect } from './PatientSelect'

const inputCls =
  'w-full rounded-[10px] border border-[#cde0db] bg-[#f8fbfa] px-3.5 py-2.5 text-[14px] text-[#0f172a] outline-none focus:border-[#00a878] focus:bg-white'

const EMPTY_MED = { name: '', dosage: '', duration: '' }

export function PrescriptionModal({
  prescription,
  patients = [],
  doctors = [],
  onClose,
  onSave,
}) {
  const isEdit = Boolean(prescription)
  const [form, setForm] = useState({
    patientName: prescription?.patientName || '',
    doctorName: prescription?.doctorName || doctors[0]?.name || '',
    date: prescription?.date || new Date().toISOString().slice(0, 10),
    status: prescription?.status || 'Pending',
  })
  const [medicines, setMedicines] = useState(
    prescription?.medicines?.length
      ? prescription.medicines.map((m) => ({ ...m }))
      : [{ ...EMPTY_MED }]
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const updateMedicine = (index, field, value) => {
    setMedicines((prev) =>
      prev.map((med, i) => (i === index ? { ...med, [field]: value } : med))
    )
  }

  const addMedicineRow = () => {
    setMedicines((prev) => [...prev, { ...EMPTY_MED }])
  }

  const removeMedicineRow = (index) => {
    setMedicines((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validMeds = medicines
      .map((m) => ({
        name: m.name.trim(),
        dosage: m.dosage.trim(),
        duration: m.duration.trim(),
      }))
      .filter((m) => m.name && m.dosage && m.duration)

    if (!form.patientName.trim() || !form.doctorName.trim()) {
      setError('Patient name and doctor name are required.')
      return
    }
    if (validMeds.length === 0) {
      setError('Add at least one medicine with name, dosage, and duration.')
      return
    }

    setError('')
    setSaving(true)
    try {
      await onSave({
        patientName: form.patientName.trim(),
        doctorName: form.doctorName.trim(),
        date: form.date,
        status: form.status,
        medicines: validMeds,
      })
    } catch (err) {
      setError(err.message || 'Failed to save prescription.')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 p-4 backdrop-blur-[2px]">
      <div className="max-h-[90vh] w-full max-w-[620px] overflow-y-auto rounded-[16px] border border-[#e4efec] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#e4efec] px-6 py-4">
          <h3 className="text-[17px] font-bold text-[#0f172a]">
            {isEdit
              ? `Edit Prescription (${prescription.code})`
              : 'New Digital Prescription'}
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
                placeholder="e.g. Amit Sharma"
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Prescribed By (Doctor)
              </label>
              {doctors.length > 0 ? (
                <select
                  value={form.doctorName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, doctorName: e.target.value }))
                  }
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
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Date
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

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#334155]">
                Pharmacy Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value }))
                }
                className={inputCls}
              >
                <option value="Pending">Pending</option>
                <option value="Dispensed">Dispensed</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-semibold text-[#334155]">
                Medicines
              </label>
              <button
                type="button"
                onClick={addMedicineRow}
                className="inline-flex items-center gap-1 rounded-lg bg-[#eaf7f3] px-2.5 py-1 text-[12px] font-semibold text-[#00a878] hover:bg-[#d7f0e8]"
              >
                <NavIcon name="plus" className="h-3.5 w-3.5" />
                Add Medicine
              </button>
            </div>

            <div className="space-y-2">
              {medicines.map((med, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-[10px] border border-[#e4efec] bg-[#f8fbfa] p-2.5 sm:grid-cols-[1.3fr_1fr_0.9fr_auto]"
                >
                  <input
                    type="text"
                    value={med.name}
                    onChange={(e) =>
                      updateMedicine(idx, 'name', e.target.value)
                    }
                    placeholder="Medicine name"
                    className="rounded-lg border border-[#cde0db] bg-white px-2.5 py-1.5 text-[13px] text-[#0f172a] outline-none focus:border-[#00a878]"
                    required
                  />
                  <input
                    type="text"
                    value={med.dosage}
                    onChange={(e) =>
                      updateMedicine(idx, 'dosage', e.target.value)
                    }
                    placeholder="Dosage (e.g. 1-0-1)"
                    className="rounded-lg border border-[#cde0db] bg-white px-2.5 py-1.5 text-[13px] text-[#0f172a] outline-none focus:border-[#00a878]"
                    required
                  />
                  <input
                    type="text"
                    value={med.duration}
                    onChange={(e) =>
                      updateMedicine(idx, 'duration', e.target.value)
                    }
                    placeholder="Duration (5 days)"
                    className="rounded-lg border border-[#cde0db] bg-white px-2.5 py-1.5 text-[13px] text-[#0f172a] outline-none focus:border-[#00a878]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => removeMedicineRow(idx)}
                    disabled={medicines.length === 1}
                    title="Remove medicine"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4efec] bg-white text-[#64748b] hover:border-[#ef4444] hover:text-[#ef4444] disabled:opacity-40"
                  >
                    <NavIcon name="trash" className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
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
                  : 'Create Prescription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
