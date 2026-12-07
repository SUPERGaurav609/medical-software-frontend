import bhujLogo from '../../assets/images/bhuj-logo.png'

function SlipFrame({ title, subtitle = 'Hospital', children, footer }) {
  return (
    <div className="rounded-2xl border border-[#dfeeea] bg-white overflow-hidden">
      <div className="py-3 px-5 text-center border-b border-[#e8f1ee]">
        <h3 className="text-[16px] font-bold text-[#0b1315]">{title}</h3>
      </div>

      <div className="py-3.5 px-5 text-center border-b border-[#e8f1ee] bg-[#fbfefe]">
        <img
          src={bhujLogo}
          alt="BHUJ ENTERPRISES"
          className="h-12 w-auto mx-auto object-contain select-none"
        />
        <p className="mt-1 text-[12.5px] font-medium text-[#4b5563]">
          {subtitle}
        </p>
      </div>

      <div className="p-5">{children}</div>

      {footer && (
        <div className="py-2.5 px-5 text-center border-t border-[#e8f1ee] bg-[#fbfefe] text-[12px] text-[#4b5563]">
          {footer}
        </div>
      )}
    </div>
  )
}

export default SlipFrame
