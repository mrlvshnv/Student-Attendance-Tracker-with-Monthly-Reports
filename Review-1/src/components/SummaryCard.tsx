import { useId, useState } from 'react'
import { Info, type LucideIcon } from 'lucide-react'

type Props = {
  label: string
  value: string | number
  icon: LucideIcon
  color: string
  description: string
  trend?: number[]
  note?: string
}
export default function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
  description,
  trend,
  note,
}: Props) {
  const [showInfo, setShowInfo] = useState<boolean>(false)
  const id = useId()
  const points = trend?.map((v, i) => {
    const min = Math.min(...trend),
      span = Math.max(...trend) - min
    return [(i * 96) / (trend.length - 1), span ? 30 - (24 * (v - min)) / span : 20]
  })
  const line = points
    ?.map(([x, y], i) => {
      if (i === 0) return 'M0 ' + y
      const [lastX, lastY] = points[i - 1]
      return 'C' + [(x + lastX) / 2, lastY, (x + lastX) / 2, y, x, y].join(' ')
    })
    .join(' ')
  return (
    <article className={'panel summary ' + color}>
      <div className="inline">
        <span className="iconbox">
          <Icon size={20} />
        </span>
        <h2>{label}</h2>
        <button
          className="hint"
          aria-label={'About ' + label}
          aria-expanded={showInfo}
          onBlur={() => setShowInfo(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowInfo(false)
          }}
          onClick={() => setShowInfo(!showInfo)}
        >
          <Info size={15} />
        </button>
      </div>
      {showInfo && (
        <div className="tip" role="status">
          {description}
        </div>
      )}
      <div className="statline">
        <strong>{value}</strong>
        {note && <span>{note}</span>}
        {points && points.length > 1 && (
          <svg aria-hidden="true" viewBox="0 0 98 40">
            <defs>
              <linearGradient id={id} x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".22" />
                <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
              </linearGradient>
            </defs>
            <path d={line + ' L96 40 H0 Z'} fill={'url(#' + id + ')'} />
            <path
              d={line}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>
    </article>
  )
}
