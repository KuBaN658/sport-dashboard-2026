import type { TooltipProps } from 'recharts'
import { formatNumber } from '@/lib/dashboard'

type ChartTooltipProps = TooltipProps<number, string> & {
  suffix?: string
}

export function ChartTooltip({ active, payload, label, suffix = '' }: ChartTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      {label !== undefined && <span>{String(label)}</span>}
      {payload.map((entry, index) => (
        <div className="chart-tooltip-row" key={`${entry.name ?? 'value'}-${index}`}>
          <i style={{ backgroundColor: entry.color ?? entry.payload?.fill ?? '#005BBB' }} />
          <span>{entry.name}</span>
          <strong>{formatNumber(Number(entry.value ?? 0))}{suffix}</strong>
        </div>
      ))}
    </div>
  )
}
