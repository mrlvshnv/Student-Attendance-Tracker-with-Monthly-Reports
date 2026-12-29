import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { formatDate, statuses } from '../attendance'

export default function Trend({ days, size }) {
  const [limit, setLimit] = useState(7)
  const recent = days.slice(-limit)
  const max = Math.ceil(size / 8) * 8
  return (
    <section className="panel trend">
      <div className="between">
        <h2>Attendance trend</h2>
        <label className="picker small">
          <select
            aria-label="Trend period"
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          >
            <option value={7}>Last 7 classes</option>
            <option value={14}>Last 14 classes</option>
          </select>
          <ChevronDown size={15} />
        </label>
      </div>
      <div className="legend">
        {statuses.map((mark) => (
          <span className={mark} key={mark}>
            {mark}
          </span>
        ))}
      </div>
      <div className={'plot ' + (limit > 7 ? 'dense' : '')}>
        {[0, 1, 2, 3, 4].map((tick) => (
          <div className="gridline" key={tick} style={{ bottom: tick * 25 + '%' }}>
            <span>{(max * tick) / 4}</span>
          </div>
        ))}
        {recent.map(({ date, ...stats }, i) => {
          const description = statuses.map((s) => stats[s] + ' ' + s).join(', ')
          return (
            <Link
              className="barset"
              key={date}
              aria-label={formatDate(date) + ', ' + description + '. Edit'}
              to={'/mark-attendance?date=' + date}
            >
              {statuses.map((s) => (
                <i key={s} className={s} style={{ height: (100 * stats[s]) / max + '%' }} />
              ))}
              <span className="xlabel">
                {limit > 7
                  ? Number(date.slice(-2))
                  : formatDate(date, { day: 'numeric', month: 'short' })}
              </span>
              <span className={'tooltip ' + (i < 2 ? 'left' : i >= limit - 2 ? 'right' : '')}>
                {formatDate(date)}
                <br />
                {description}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
