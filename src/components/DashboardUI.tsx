import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'
import { colors, formatNumber } from '@/lib/dashboard'
import type { BarItem } from '@/lib/dashboard'

export function Panel({
  title,
  subtitle,
  action,
  children,
  className = '',
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accent = 'blue',
}: {
  label: string
  value: string
  detail: string
  icon: LucideIcon
  accent?: 'blue' | 'green' | 'orange' | 'navy'
}) {
  return (
    <article className={`metric-card metric-${accent}`}>
      <div className="metric-topline">
        <span>{label}</span>
        <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  )
}

export function SegmentControl({
  value,
  onChange,
  options,
  label,
}: {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  label: string
}) {
  return (
    <div className="segment" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          className={value === option.value ? 'active' : ''}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function BarList({
  items,
  max,
  valueSuffix = '',
}: {
  items: BarItem[]
  max?: number
  valueSuffix?: string
}) {
  const maximum = max ?? Math.max(...items.map((item) => item.value), 1)
  return (
    <div className="bar-list">
      {items.map((item) => (
        <div className="bar-row" key={item.label}>
          <div className="bar-label" title={item.label}>{item.label}</div>
          <div className="bar-track" aria-hidden="true">
            <div
              className="bar-fill"
              style={{
                width: `${Math.max((item.value / maximum) * 100, item.value > 0 ? 1.5 : 0)}%`,
                backgroundColor: item.color ?? colors.blue,
              }}
            />
          </div>
          <div className="bar-value">
            <strong>{formatNumber(item.value)}{valueSuffix}</strong>
            {item.detail && <span>{item.detail}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Insight({
  label,
  children,
  tone = 'blue',
}: {
  label: string
  children: ReactNode
  tone?: 'blue' | 'green' | 'orange' | 'neutral'
}) {
  return (
    <aside className={`insight insight-${tone}`}>
      <span>{label}</span>
      <div>{children}</div>
    </aside>
  )
}

export function TextLinkButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="text-link" onClick={onClick}>
      {children}
      <ArrowUpRight size={16} aria-hidden="true" />
    </button>
  )
}
