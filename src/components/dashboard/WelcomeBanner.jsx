import hospitalBanner from '../../assets/images/hospital-banner.png'

function WelcomeBanner({ userName = 'Admin' }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-[#cceae2] bg-gradient-to-r from-[#d8f3ec] via-[#e9f8f4] to-[#f7fcfb] px-6 py-5 sm:px-7 sm:py-6 min-h-[104px] flex items-center shadow-[0_4px_18px_rgba(12,107,92,0.04)]">
      {/* Right-side Hospital & Swoosh Background Image */}
      <img
        src={hospitalBanner}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-0 bottom-0 h-full w-auto max-w-[58%] object-contain object-right-bottom opacity-95 hidden sm:block"
      />

      {/* Left Content */}
      <div className="relative z-10 max-w-lg">
        <h1 className="text-[20px] sm:text-[23px] font-bold tracking-tight text-[#0b1315] flex items-center gap-2">
          <span>Welcome Back, {userName}</span>
          <span role="img" aria-label="wave">
            👋
          </span>
        </h1>
        <p className="mt-0.5 text-[13px] sm:text-[13.5px] text-[#3f5553]">
          Here&apos;s what&apos;s happening in your hospital today
        </p>
      </div>
    </section>
  )
}

export default WelcomeBanner
