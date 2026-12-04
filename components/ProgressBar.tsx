export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100)
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-sm tabular-nums text-muted">{pct}%</p>
      </div>
      <div
        className="mt-2 h-3 overflow-hidden rounded-full bg-[#E7DCCE]"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
      >
        <div className="h-full rounded-full bg-moss" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
