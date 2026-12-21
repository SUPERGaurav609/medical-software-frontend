import { useState } from 'react'
import { NavIcon } from '../common/DashboardIcons'

function AppointmentModal({
  initialData,
  patients = [],
  doctors = [],
  departments = [],
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialData)
  const [patientName, setPatientName] = useState(
    initialData?.patientName ?? '',
  )
  const [phone, setPhone] = useState(initialData?.phone ?? '')
  const [doctorName, setDoctorName] = useState(
    initialData?.doctorName ?? doctors[0]?.name ?? '',
  )
  const [department, setDepartment] = useState(
    initialData?.department ??
      doctors[0]?.department ??
      departments[0]?.name ??
      '',
  )
  const [date, setDate] = useState(
    initialData?.date ?? new Date().toISOString().slice(0, 10),
  )
  const [time, setTime] = useState(initialData?.time ?? '10:30 AM')
  const [type, setType] = useState(initialData?.type ?? 'OPD')
  const [status, setStatus] = useState(initialData?.status ?? 'Scheduled')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handlePatientChange = (selectedName) => {
    setPatientName(selectedName)
    setError('')
    const matched = patients.find((p) => p.name === selectedName)
    if (matched?.phone) {
      setPhone(matched.phone)
    }
  }

  const handleDoctorChange = (selectedName) => {
    setDoctorName(selectedName)
    const matched = doctors.find((d) => d.name === selectedName)
    if (matched?.department) {
      setDepartment(matched.department)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!patientName.trim() || !doctorName.trim() || !department.trim()) {
      setError('Patient name, doctor, and department are required.')
      return
    }

    setSaving(true)
    setError('')
    try {
      await onSave({
        id: initialData?.id,
        patientName: patientName.trim(),
        phone: phone.trim() || '+91 98250 00000',
        doctorName: doctorName.trim(),
        department: department.trim(),
        date,
        time: time.trim() || '10:30 AM',
        type,
        status,
      })
    } catch (err) {
      setError(err.message || 'Failed to save appointment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        <div className="flex items-center justify-between pb-4 border-b border-[#eef5f3]">
          <div>
            <h2 className="text-[18px] font-bold text-[#0b1315]">
              {isEditing ? 'Edit Appointment' : 'Book Appointment'}
            </h2>
            <p className="text-[12.5px] text-[#5c6d70] mt-0.5">
              Schedule or update patient consultation slot.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5c6d70] hover:bg-[#f0f7f5] hover:text-[#0b1315] transition cursor-pointer"
          >
            <NavIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Patient Name <span className="text-rose-500">*</span>
              </label>
              {patients.length > 0 ? (
                <select
                  required
                  value={patientName}
                  onChange={(e) => handlePatientChange(e.target.value)}
                  aria-label="Patient Name"
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
                >
                  <option value="">-- Select Patient --</option>
                  {patientName &&
                    !patients.some((p) => p.name === patientName) && (
                      <option value={patientName}>{patientName}</option>
                    )}
                  {patients.map((pat) => (
                    <option key={pat.id} value={pat.name}>
                      {pat.name}
                      {pat.uhid ? ` (${pat.uhid})` : ''}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => {
                    setPatientName(e.target.value)
                    setError('')
                  }}
                  placeholder="e.g. Amit Kumar"
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98250 11223"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Doctor <span className="text-rose-500">*</span>
              </label>
              {doctors.length > 0 ? (
                <select
                  required
                  value={doctorName}
                  onChange={(e) => handleDoctorChange(e.target.value)}
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.name}>
                      {doc.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="e.g. Dr. Rahul Sharma"
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Department <span className="text-rose-500">*</span>
              </label>
              {departments.length > 0 ? (
                <select
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
                >
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Cardiology"
                  className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Time Slot
              </label>
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="10:30 AM"
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option>OPD</option>
                <option>Follow-up</option>
                <option>Emergency</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#2c3e3d] mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-[#dfece8] bg-[#f8fcfa] px-3.5 py-2 text-[13.5px] text-[#111827] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
            >
              <option>Scheduled</option>
              <option>Checked In</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.24)] hover:from-[#009f72] hover:to-[#008c64] disabled:opacity-65 transition cursor-pointer"
            >
              {saving
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Book Appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AppointmentModal
