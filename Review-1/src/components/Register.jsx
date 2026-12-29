import { useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { statuses, matches } from '../attendance'
import StudentRow from './StudentRow'

export function Rows({ rows, report = false }) {
  return (
    <div className="tablebox">
      <table>
        <thead>
          <tr>
            <th>Student</th>
            {report ? statuses.map((s) => <th key={s}>{s}</th>) : <th>Today’s status</th>}
            <th>{report ? 'Attendance' : 'This month'}</th>
            <th aria-label="Expand dates" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <StudentRow key={row.student.id} mode={report ? 'report' : 'register'} {...row} />
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="empty">No students match these filters.</p>}
    </div>
  )
}

export default function Register({ rows, title = 'Class register' }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const visible = rows.filter(
    (row) => matches(row.student, query) && (!filter || filter === (row.status || 'Unmarked'))
  )
  return (
    <section className="panel register">
      <div className="tools">
        <h2>
          {title} <span className="badge">{visible.length}</span>
        </h2>
        <label className="search">
          <Search size={16} />
          <input
            type="search"
            aria-label="Search students"
            placeholder="Search students"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="picker small">
          <select
            value={filter}
            aria-label="Filter status"
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {[...statuses, 'Unmarked'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <ChevronDown size={15} />
        </label>
      </div>
      <Rows rows={visible} />
    </section>
  )
}
