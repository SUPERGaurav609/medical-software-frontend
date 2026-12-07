function AuthBackground() {
  return (
    <>
      {/* Bottom-Left Decorative Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 180"
        className="pointer-events-none absolute bottom-0 left-0 w-36 h-28 select-none"
        fill="none"
      >
        <path
          d="M0 30C24 42 40 76 62 110C84 144 128 164 195 180H0V30Z"
          fill="#9ae6cf"
          fillOpacity="0.45"
        />
        <path
          d="M0 68C28 84 44 114 70 142C92 165 130 174 170 180H0V68Z"
          fill="#4fd1ac"
          fillOpacity="0.45"
        />
        <path
          d="M0 105C22 118 38 142 64 162C84 176 110 179 136 180H0V105Z"
          fill="#00a878"
          fillOpacity="0.9"
        />
      </svg>

      {/* Bottom-Right Decorative Leaf Accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none absolute bottom-0 right-0 w-20 h-20 select-none"
        fill="none"
      >
        <path
          d="M120 120H55C64 95 82 76 105 66C110 64 115 62 120 61V120Z"
          fill="#b8efe0"
          fillOpacity="0.55"
        />
        <path
          d="M88 52C82 68 88 86 102 94C110 78 104 60 88 52Z"
          fill="#00a878"
          fillOpacity="0.85"
        />
        <path
          d="M114 74C102 74 92 84 92 96C104 98 114 88 114 74Z"
          fill="#34c79b"
          fillOpacity="0.8"
        />
      </svg>
    </>
  )
}

export default AuthBackground
