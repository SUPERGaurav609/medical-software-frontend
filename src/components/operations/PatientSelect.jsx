export function PatientSelect({
  value,
  onChange,
  patients = [],
  placeholder = 'e.g. Rajesh Verma',
  className = '',
  required = true,
}) {
  if (patients.length === 0) {
    return (
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={className}
        required={required}
      />
    )
  }

  const hasLegacyValue =
    Boolean(value) && !patients.some((p) => p.name === value)

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Patient Name"
      className={`${className} cursor-pointer`}
      required={required}
    >
      <option value="">-- Select Patient --</option>
      {hasLegacyValue && <option value={value}>{value}</option>}
      {patients.map((pat) => (
        <option key={pat.id} value={pat.name}>
          {pat.name}
          {pat.uhid ? ` (${pat.uhid})` : ''}
        </option>
      ))}
    </select>
  )
}
