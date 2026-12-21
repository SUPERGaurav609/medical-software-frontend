import { useState } from 'react'
import { NavIcon } from '../common/DashboardIcons'
import { PatientSelect } from './PatientSelect'

const inputCls =
  'w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none'

function TestOrderModal({
  order = null,
  patients = [],
  labTests = [],
  doctors = [],
  onClose,
  onSave,
}) {
  const isEdit = Boolean(order)
  const [patientName, setPatientName] = useState(order?.patientName || '')
  const [testName, setTestName] = useState(
    order?.testName || labTests[0]?.name || ''
  )
  const [doctorName, setDoctorName] = useState(
    order?.doctorName || doctors[0]?.name || ''
  )
  const [orderDate, setOrderDate] = useState(
    order?.orderDate || new Date().toISOString().slice(0, 10)
  )
  const [priority, setPriority] = useState(order?.priority || 'Normal')
  const [status, setStatus] = useState(order?.status || 'Requested')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!patientName.trim() || !testName.trim() || !doctorName.trim()) {
      setError('Patient name, lab test, and doctor name are required.')
      return
    }
    setError('')
    setSaving(true)
    try {
      await onSave({
        patientName: patientName.trim(),
        testName: testName.trim(),
        doctorName: doctorName.trim(),
        orderDate,
        priority,
        status,
      })
    } catch (err) {
      setError(err.message || 'Failed to save test order.')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        <div className="flex items-center justify-between pb-4 border-b border-[#eef5f3]">
          <div>
            <h2 className="text-[18px] font-bold text-[#0b1315]">
              {isEdit ? `Edit Order (${order.orderCode})` : 'Create Test Order'}
            </h2>
            <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
              Order a diagnostic lab test for a patient.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-[#f0f7f5] transition cursor-pointer"
          >
            <NavIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {error && (
            <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2 text-[12.5px] text-[#b91c1c]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              Patient Name <span className="text-rose-500">*</span>
            </label>
            <PatientSelect
              value={patientName}
              patients={patients}
              onChange={setPatientName}
              placeholder="e.g. Amit Kumar"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              Lab Test <span className="text-rose-500">*</span>
            </label>
            {labTests.length > 0 ? (
              <select
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className={`${inputCls} cursor-pointer`}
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
                required
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                placeholder="e.g. Complete Blood Count"
                className={inputCls}
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Ordered By <span className="text-rose-500">*</span>
              </label>
              {doctors.length > 0 ? (
                <select
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className={`${inputCls} cursor-pointer`}
                  required
                >
                  <option value="">Select doctor</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="Doctor name"
                  className={inputCls}
                />
              )}
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Order Date
              </label>
              <input
                type="date"
                required
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={`${inputCls} cursor-pointer`}
              >
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent</option>
                <option value="Stat">Stat</option>
              </select>
            </div>

            {isEdit && (
              <div>
                <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                  Stage
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={`${inputCls} cursor-pointer`}
                >
                  <option value="Requested">Requested</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Sample Collected">Sample Collected</option>
                  <option value="Processing">Processing</option>
                  <option value="Completed">Completed</option>
                  <option value="Published">Published</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? 'Saving...'
                : isEdit
                  ? 'Save Changes'
                  : 'Create Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TestOrderModal
