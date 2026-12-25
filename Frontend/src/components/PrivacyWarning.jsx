export default function PrivacyWarning() {
  return (
    <p className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
      <span aria-hidden="true">⚠️</span>
      <span>
        Don't paste private info like passwords, OTPs, card numbers or ID numbers.
      </span>
    </p>
  )
}