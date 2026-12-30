import { useState } from 'react'
import { formatDate, missedDays } from '../attendance'
import type { Day } from '../model'

type Props = {
  name: string
  history: Day[]
  compact?: boolean
}

export default function AttendanceHistory({ name, history, compact = false }: Props) {
  const [missedOnly, setMissedOnly] = useState(false)
  if (!history.length) return <p role="status">No attendance recorded in this period.</p>

  const missed = missedDays(history)
  const visible = missedOnly ? missed : history
  return (
    <>
      <div className="history-filter" role="group" aria-label={'Attendance history for ' + name}>
        <button type="button" aria-pressed={!missedOnly} onClick={() => setMissedOnly(false)}>
          All days <span>{history.length}</span>
        </button>
        <button type="button" aria-pressed={missedOnly} onClick={() => setMissedOnly(true)}>
          Missed days <span>{missed.length}</span>
        </button>
      </div>
      {!visible.length ? (
        <p role="status">No absences in this period.</p>
      ) : (
        <div className={compact ? 'dates' : undefined}>
          {visible.map(({ date, status }) =>
            compact ? (
              <span key={date} className={'pill ' + status}>
                <time dateTime={date} title={formatDate(date)}>
                  {formatDate(date, { day: 'numeric', month: 'short' })}
                </time>
                · {status}
              </span>
            ) : (
              <div className="between" key={date}>
                <time dateTime={date}>{formatDate(date)}</time>
                <span className={'pill ' + status}>{status}</span>
              </div>
            )
          )}
        </div>
      )}
    </>
  )
}
