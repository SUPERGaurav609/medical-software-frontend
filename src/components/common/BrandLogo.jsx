import bhujLogo from '../../assets/images/bhuj-logo.png'

function BrandLogo({ showTagline = true }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-full flex justify-center mb-2">
        <img
          src={bhujLogo}
          alt="Bhuj Enterprises"
          className="h-16 sm:h-[70px] w-auto object-contain select-none"
        />
      </div>

      {showTagline && (
        <p className="text-[14px] font-medium tracking-wide text-[#1e3534] flex items-center gap-2.5">
          <span>Health</span>
          <span className="h-1 w-1 rounded-full bg-[#00a878]" />
          <span>Care</span>
          <span className="h-1 w-1 rounded-full bg-[#00a878]" />
          <span>Together</span>
        </p>
      )}
    </div>
  )
}

export default BrandLogo
