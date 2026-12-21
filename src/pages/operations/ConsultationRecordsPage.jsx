import { useEffect, useMemo, useState } from 'react'
import { NavIcon } from '../../components/common/DashboardIcons'
import ConfirmModal from '../../components/common/ConfirmModal'
import DetailViewModal from '../../components/operations/DetailViewModal'
import { ConsultationModal } from '../../components/operations/ConsultationModal'
import {
  fetchConsultations,
  createConsultation,
  updateConsultation,
  deleteConsultation,
} from '../../api/consultationApi'
import { fetchDoctors } from '../../api/doctorApi'
import { fetchDepartments } from '../../api/departmentApi'
import { fetchPatients } from '../../api/patientApi'

const STATUS_BADGE = {
  Completed: 'bg-[#e6f7f1] text-[#00a878]',
  'Follow-up Due': 'bg-[#fef3c7] text-[#d97706]',
}

export default function ConsultationRecordsPage() {
  const [records, setRecords] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const [modalMode, setModalMode] = useState(null)
  const [editingRecord, setEditingRecord] = useState(null)
  const [deletingRecord, setDeletingRecord] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchConsultations(),
      fetchDoctors(),
      fetchDepartments(),
      fetchPatients().catch(() => ({ patients: [] })),
    ])
      .then(([consultRes, doctorRes, deptRes, patRes]) => {
        if (!active) return
        setRecords(consultRes.consultations || [])
        setDoctors(doctorRes.doctors || [])
        setDepartments(deptRes.departments || [])
        setPatients(patRes.patients || [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load consultation records.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const departmentOptions = useMemo(() => {
    const names = new Set([
      ...departments.map((d) => d.name),
      ...records.map((r) => r.department),
    ])
    return ['All', ...Array.from(names).filter(Boolean)]
  }, [departments, records])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return records.filter((rec) => {
      const matchesDept =
        deptFilter === 'All' || rec.department === deptFilter
      const matchesSearch =
        !q ||
        rec.code?.toLowerCase().includes(q) ||
        rec.patientName?.toLowerCase().includes(q) ||
        rec.doctorName?.toLowerCase().includes(q) ||
        rec.diagnosis?.toLowerCase().includes(q)
      return matchesDept && matchesSearch
    })
  }, [records, search, deptFilter])

  const handleSave = async (payload) => {
    if (modalMode === 'edit' && editingRecord) {
      const res = await updateConsultation(editingRecord.id, payload)
      setRecords((prev) =>
        prev.map((item) =>
          item.id === editingRecord.id ? res.consultation : item
        )
      )
    } else {
      const res = await createConsultation(payload)
      setRecords((prev) => [res.consultation, ...prev])
    }
    setModalMode(null)
    setEditingRecord(null)
  }

  const handleDelete = async () => {
    if (!deletingRecord) return
    try {
      await deleteConsultation(deletingRecord.id)
      setRecords((prev) =>
        prev.filter((item) => item.id !== deletingRecord.id)
      )
      setDeletingRecord(null)
    } catch (err) {
      setError(err.message || 'Failed to delete consultation record.')
      setDeletingRecord(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-bold text-[#0f172a]">
            Consultation Records
          </h2>
          <p className="text-[13px] text-[#64748b]">
            OPD &amp; clinical consultation history, diagnoses, and doctor notes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRecord(null)
            setModalMode('add')
          }}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-[10px] bg-[#00a878] px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#00946a]"
        >
          <NavIcon name="plus" className="h-4 w-4" />
          Add Record
        </button>
      </div>

      {error && (
        <div className="rounded-[12px] border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]">
          {error}
        </div>
      )}

      <div className="rounded-[14px] border border-[#e4efec] bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[240px] flex-1 sm:max-w-[360px]">
            <NavIcon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, patient, doctor, or diagnosis..."
              className="w-full rounded-[10px] border border-[#cde0db] bg-[#f8fbfa] py-2 pl-9 pr-3 text-[13px] text-[#0f172a] outline-none focus:border-[#00a878] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-[10px] border border-[#cde0db] bg-[#f8fbfa] px-3 py-2 text-[13px] font-medium text-[#334155] outline-none focus:border-[#00a878] focus:bg-white"
            >
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#e4efec] text-[12px] font-semibold uppercase tracking-wider text-[#64748b]">
                <th className="whitespace-nowrap px-4 py-3">Record ID</th>
                <th className="whitespace-nowrap px-4 py-3">Patient</th>
                <th className="whitespace-nowrap px-4 py-3">Doctor</th>
                <th className="whitespace-nowrap px-4 py-3">Department</th>
                <th className="whitespace-nowrap px-4 py-3">Date</th>
                <th className="whitespace-nowrap px-4 py-3">Diagnosis</th>
                <th className="whitespace-nowrap px-4 py-3">Status</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9] text-[13px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-[#64748b]"
                  >
                    Loading consultation records...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-[#64748b]"
                  >
                    No consultation records found.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => (
                  <tr
                    key={rec.id}
                    className="transition-colors hover:bg-[#f8fbfa]"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#00a878]">
                      {rec.code}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0f172a]">
                      {rec.patientName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#334155]">
                      {rec.doctorName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#475569]">
                      {rec.department}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#475569]">
                      {rec.date}
                    </td>
                    <td className="px-4 py-3 text-[#334155]">
                      {rec.diagnosis}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                          STATUS_BADGE[rec.status] ||
                          'bg-[#e6f7f1] text-[#00a878]'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelected(rec)}
                          title="View Details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4efec] text-[#475569] hover:border-[#00a878] hover:text-[#00a878]"
                        >
                          <NavIcon name="eye" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRecord(rec)
                            setModalMode('edit')
                          }}
                          title="Edit Record"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4efec] text-[#475569] hover:border-[#00a878] hover:text-[#00a878]"
                        >
                          <NavIcon name="pencil" className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingRecord(rec)}
                          title="Delete Record"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e4efec] text-[#475569] hover:border-[#ef4444] hover:text-[#ef4444]"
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
      </div>

      {selected && (
        <DetailViewModal
          title={`Consultation ${selected.code}`}
          subtitle={`${selected.patientName} • ${selected.date}`}
          onClose={() => setSelected(null)}
        >
          <div className="space-y-3 text-[13px]">
            <div className="grid grid-cols-2 gap-3 rounded-[10px] bg-[#f8fbfa] p-3">
              <div>
                <p className="text-[#64748b]">Doctor</p>
                <p className="font-semibold text-[#0f172a]">
                  {selected.doctorName}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Department</p>
                <p className="font-semibold text-[#0f172a]">
                  {selected.department}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Diagnosis</p>
                <p className="font-semibold text-[#0f172a]">
                  {selected.diagnosis}
                </p>
              </div>
              <div>
                <p className="text-[#64748b]">Status</p>
                <p className="font-semibold text-[#00a878]">
                  {selected.status}
                </p>
              </div>
            </div>
            <div>
              <p className="mb-1 font-semibold text-[#334155]">Vitals</p>
              <p className="rounded-[10px] border border-[#e4efec] p-3 text-[#475569]">
                {selected.vitals || 'Not recorded'}
              </p>
            </div>
            <div>
              <p className="mb-1 font-semibold text-[#334155]">
                Doctor Notes &amp; Prescription
              </p>
              <p className="rounded-[10px] border border-[#e4efec] p-3 text-[#475569]">
                {selected.notes || 'No clinical notes added.'}
              </p>
            </div>
          </div>
        </DetailViewModal>
      )}

      {modalMode && (
        <ConsultationModal
          consultation={modalMode === 'edit' ? editingRecord : null}
          patients={patients}
          doctors={doctors}
          departments={departments}
          onClose={() => {
            setModalMode(null)
            setEditingRecord(null)
          }}
          onSave={handleSave}
        />
      )}

      {deletingRecord && (
        <ConfirmModal
          title="Delete Consultation Record"
          message={`Are you sure you want to delete consultation record ${deletingRecord.code} for ${deletingRecord.patientName}? This action cannot be undone.`}
          confirmLabel="Delete"
          onCancel={() => setDeletingRecord(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}
