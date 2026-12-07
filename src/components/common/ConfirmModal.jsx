import { NavIcon } from './DashboardIcons'

function ConfirmModal({
  title,
  message,
  icon = 'trash',
  cancelLabel = 'Cancel',
  confirmLabel = 'Delete',
  onCancel,
  onConfirm,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-sm rounded-2xl border border-[#dfeeea] bg-white p-6 shadow-[0_24px_60px_rgba(12,107,92,0.18)]">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <NavIcon name={icon} className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-[#0b1315]">{title}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-[#5c6d70]">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#dfece8] bg-white px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#f4f9f7] transition cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-rose-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-rose-700 transition cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
