import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Check, X, Clock3, TriangleAlert } from 'lucide-react'
import type { Student, Status, Summary } from '../model'
import { formatDate, percentage } from '../attendance'

const choices = [
  { label: 'Present', Icon: Check },
  { label: 'Absent', Icon: X },
  { label: 'Leave', Icon: Clock3 },
] as const

export function Identity({ student }: { student: Student }) {
  const initials = student.name
    .split(' ')
    .map((word) => word[0])
    .join('')
  return (
    <span className="identity">
      <span className={'avatar tint' + (Number(student.id.slice(-3)) % 6)}>{initials}</span>
      <span>
        {student.name}
        <small>{student.id}</small>
      </span>
    </span>
  )
}

type Props = { student: Student; status?: Status } & (
  | { mode: 'mark'; onMark: (id: string, status: Status) => void }
  | { mode: 'report' | 'register'; summary: Summary }
)
export default function StudentRow(props: Props) {
  const [expanded, setExpanded] = useState<boolean>(false)
  const { student, status } = props
  if (props.mode === 'mark')
    return (
      <tr>
        <td>
          <Identity student={student} />
        </td>
        <td>
          <div className="choices" role="group" aria-label={student.name}>
            {choices.map(({ label, Icon }) => (
              <button
                key={label}
                type="button"
                className={label}
                aria-pressed={status === label}
                aria-label={student.name + ' ' + label}
                onClick={() => props.onMark(student.id, label)}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </td>
      </tr>
    )
  const { summary } = props
  const report = props.mode === 'report'
  const days = summary.history
  return (
    <>
      <tr>
        <td>
          <Link to={'/students/' + student.id}>
            <Identity student={student} />
          </Link>
        </td>
        {!report && (
          <td>
            <span className={'pill ' + (status || 'unmarked')}>{status || 'Unmarked'}</span>
          </td>
        )}
        {report && (
          <>
            <td>{summary.Present}</td>
            <td>{summary.Absent}</td>
            <td>{summary.Leave}</td>
          </>
        )}
        <td>
          <span className={'meter' + (summary.low ? ' warn' : '')}>
            <span className="track">
              <span style={{ width: (summary.rate || 0) + '%' }} />
            </span>
            {percentage(summary.rate)}
            {summary.low && <TriangleAlert size={15} aria-label="Below 75%" />}
          </span>
        </td>
        <td>
          <button
            className="expand"
            aria-label={'Show dates for ' + student.name}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <ChevronDown size={18} />
          </button>
        </td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={report ? 6 : 4} className="expanded">
            <div className="dates">
              {days.length
                ? days.map((item) => (
                    <span key={item.date} className={'pill ' + item.status}>
                      {formatDate(item.date, { day: 'numeric', month: 'short' })} · {item.status}
                    </span>
                  ))
                : 'No saved dates in this period.'}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
