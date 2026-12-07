import { useEffect, useMemo, useState } from 'react'
import { NavIcon } from '../../components/common/DashboardIcons'
import ConfirmModal from '../../components/common/ConfirmModal'
import DetailViewModal from '../../components/operations/DetailViewModal'
import { fetchAuditLogs, deleteAuditLog } from '../../api/auditLogApi'

const SEVERITY_BADGE = {
  Info: 'bg-[#e3f7ef] text-[#059669]',
  Warning: 'bg-amber-50 text-amber-700',
  Critical: 'bg-rose-50 text-rose-600',
}

function AuditTrailLogsPage({ onNavigate }) {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [eventFilter, setEventFilter] = useState('All')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [selectedLog, setSelectedLog] = useState(null)
  const [deletingLog, setDeletingLog] = useState(null)

  useEffect(() => {
    let active = true
    fetchAuditLogs()
      .then((res) => {
        if (!active) return
        setLogs(res.logs || [])
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load audit logs.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const eventOptions = useMemo(() => {
    const types = new Set(logs.map((l) => l.eventType).filter(Boolean))
    return Array.from(types)
  }, [logs])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return logs.filter((log) => {
      const matchesEvent =
        eventFilter === 'All' || log.eventType === eventFilter
      const matchesSeverity =
        severityFilter === 'All' || log.severity === severityFilter
      const matchesQuery =
        !q ||
        log.actor?.toLowerCase().includes(q) ||
        log.eventType?.toLowerCase().includes(q) ||
        log.action?.toLowerCase().includes(q) ||
        log.module?.toLowerCase().includes(q) ||
        log.ipAddress?.toLowerCase().includes(q)
      return matchesEvent && matchesSeverity && matchesQuery
    })
  }, [logs, searchQuery, eventFilter, severityFilter])

  const handleExportCsv = () => {
    const rows = [
      'Timestamp,Actor,Role,EventType,Action,Module,IP Address,Severity',
      ...filtered.map(
        (l) =>
          `"${l.timestamp}","${l.actor}","${l.role}","${l.eventType}","${l.action}","${l.module}","${l.ipAddress}","${l.severity}"`
      ),
    ].join('\n')

    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'Bhuj_Enterprises_Audit_Logs.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleDelete = async () => {
    if (!deletingLog) return
    try {
      await deleteAuditLog(deletingLog.id)
      setLogs((prev) => prev.filter((item) => item.id !== deletingLog.id))
      if (selectedLog?.id === deletingLog.id) setSelectedLog(null)
      setDeletingLog(null)
    } catch (err) {
      setError(err.message || 'Failed to delete audit log.')
      setDeletingLog(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#0b1315]">
            Audit Trail Logs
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
            <span className="font-medium text-[#2c3e3d]">Audit Trail Logs</span>
          </nav>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#00b07e] to-[#009b70] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_rgba(0,168,120,0.25)] hover:from-[#009f72] hover:to-[#008c64] disabled:opacity-50 transition cursor-pointer"
        >
          <span>Export Logs (CSV)</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]">
          {error}
        </div>
      )}

      {/* Main Card */}
      <div className="rounded-2xl border border-[#e4efec] bg-white p-4 sm:p-5 shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] px-3.5 py-2 w-full sm:w-80 focus-within:border-[#00a878] focus-within:bg-white transition">
            <NavIcon name="search" className="h-4 w-4 shrink-0 text-[#6b7c80]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Actor, Action, Module or IP..."
              className="w-full bg-transparent text-[13px] text-[#111827] placeholder:text-[#7a8b89] focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative w-full sm:w-48">
              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                aria-label="Filter by event type"
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Events</option>
                {eventOptions.map((ev) => (
                  <option key={ev} value={ev}>
                    {ev}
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
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                aria-label="Filter by severity"
                className="w-full appearance-none rounded-xl border border-[#e2eeeb] bg-[#f8fcfa] py-2 pl-3.5 pr-9 text-[13px] font-medium text-[#2c3e3d] focus:border-[#00a878] focus:bg-white focus:outline-none cursor-pointer"
              >
                <option value="All">All Severity</option>
                <option value="Info">Info</option>
                <option value="Warning">Warning</option>
                <option value="Critical">Critical</option>
              </select>
              <NavIcon
                name="chevron-down"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5c6d70]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#e8f1ee]">
          <table className="w-full min-w-[960px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f4f9f7] border-b border-[#e8f1ee] text-[12px] font-semibold text-[#2c3e3d] whitespace-nowrap">
                <th className="py-3 pl-4 pr-2.5">Timestamp</th>
                <th className="py-3 px-2.5">Actor</th>
                <th className="py-3 px-2.5">Action</th>
                <th className="py-3 px-2.5">Module</th>
                <th className="py-3 px-2.5">IP Address</th>
                <th className="py-3 px-2.5">Severity</th>
                <th className="py-3 pl-2.5 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef5f3] text-[13px]">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    Loading audit logs...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-[13.5px] text-[#5c6d70]"
                  >
                    No audit logs found matching your criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-[#f9fdfc] transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-2.5 font-mono text-[12px] text-[#4b5563] whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap">
                      <p className="font-medium text-[#0b1315]">{log.actor}</p>
                      <p className="text-[11.5px] text-[#6b7c80]">{log.role}</p>
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap">
                      <span className="inline-block rounded-md bg-[#eff8f5] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0f766e] mb-0.5">
                        {log.eventType}
                      </span>
                      <p className="text-[#1f2937]">{log.action}</p>
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap">
                      <span className="inline-flex rounded-lg bg-[#eff8f5] px-2.5 py-0.5 text-[12px] font-semibold text-[#0f766e] whitespace-nowrap">
                        {log.module}
                      </span>
                    </td>
                    <td className="py-3.5 px-2.5 font-mono text-[12.5px] text-[#4b5563] whitespace-nowrap">
                      {log.ipAddress}
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-3 py-0.5 text-[12px] font-semibold whitespace-nowrap ${
                          SEVERITY_BADGE[log.severity] ??
                          'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {log.severity}
                      </span>
                    </td>
                    <td className="py-3.5 pl-2.5 pr-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="rounded-lg border border-[#dfece8] bg-[#f8fcfa] px-3 py-1 text-[12px] font-semibold text-[#00a878] hover:bg-[#eaf7f3] transition cursor-pointer whitespace-nowrap"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingLog(log)}
                          title="Delete Log"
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

      {selectedLog && (
        <DetailViewModal
          title="Audit Event Details"
          subtitle={`${selectedLog.module} · ${selectedLog.timestamp}`}
          onClose={() => setSelectedLog(null)}
        >
          <div className="space-y-3 text-[13.5px]">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#f4f9f7] p-3.5 border border-[#e4efec]">
              <div>
                <p className="text-[11px] font-bold uppercase text-[#5c6d70]">
                  Actor
                </p>
                <p className="font-semibold text-[#0b1315]">
                  {selectedLog.actor} ({selectedLog.role})
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase text-[#5c6d70]">
                  Source IP
                </p>
                <p className="font-mono font-semibold text-[#0b1315]">
                  {selectedLog.ipAddress}
                </p>
              </div>
            </div>
            <div>
              <p className="text-[11.5px] font-bold uppercase text-[#5c6d70]">
                Action
              </p>
              <p className="mt-1 font-medium text-[#0b1315]">
                {selectedLog.action}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] font-bold uppercase text-[#5c6d70]">
                Event Summary
              </p>
              <p className="mt-1 text-[#374151] leading-relaxed">
                {selectedLog.details}
              </p>
            </div>
          </div>
        </DetailViewModal>
      )}

      {deletingLog && (
        <ConfirmModal
          title="Delete Audit Log"
          message={`Are you sure you want to delete this audit log (${deletingLog.eventType} - ${deletingLog.module})?`}
          confirmLabel="Delete"
          onCancel={() => setDeletingLog(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

export default AuditTrailLogsPage
