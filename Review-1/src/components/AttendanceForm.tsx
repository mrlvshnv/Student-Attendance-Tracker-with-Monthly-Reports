import { useState, type FormEvent } from 'react'
import { CheckCheck, Search, Save, RotateCcw } from 'lucide-react'
import type { Roll, Status, Student } from '../model'
import { countMarks, matches } from '../attendance'
import StudentRow from './StudentRow'

type Props = {
  students: Student[]
  marks: Roll
  onSave: (roll: Roll) => void
}
export default function AttendanceForm({ students, marks, onSave }: Props) {
  const [draft, setDraft] = useState<Roll>(marks)
  const [query, setQuery] = useState<string>('')
  const [error, setError] = useState<string>('')
  const visible = students.filter((s) => matches(s, query))
  const missing = students.filter((s) => !draft[s.id])
  const totals = countMarks(students.map((s) => draft[s.id]))
  function mark(id: string, status: Status) {
    setDraft((previous) => ({ ...previous, [id]: status }))
    setError('')
  }
  function markVisible() {
    const changes = Object.fromEntries(visible.map((student) => [student.id, 'Present' as const]))
    setDraft((previous) => ({ ...previous, ...changes }))
    setError('')
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (missing.length) {
      setError(
        'Choose a status for ' + missing.length + ' more, starting with ' + missing[0].name + '.'
      )
      setQuery('')
      return
    }
    onSave(draft)
  }
  return (
    <form className="panel register marking" onSubmit={submit}>
      <div className="tools">
        <label className="search">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search students"
            aria-label="Search students"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button type="button" className="subtle" disabled={!visible.length} onClick={markVisible}>
          <CheckCheck size={17} />
          {query ? 'Mark results present' : 'Mark all present'}
        </button>
      </div>
      <div className="tablebox">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Attendance</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((student) => (
              <StudentRow
                key={student.id}
                mode="mark"
                student={student}
                status={draft[student.id]}
                onMark={mark}
              />
            ))}
          </tbody>
        </table>
      </div>
      {!visible.length && <p className="empty">No matching students.</p>}
      <div className="savebar">
        {error && <p role="alert">{error}</p>}
        <div className="legend">
          {Object.entries(totals).map(([name, total]) => (
            <span key={name} className={name}>
              {total} {name}
            </span>
          ))}
          {missing.length > 0 && <span className="unmarked">{missing.length} Unmarked</span>}
        </div>
        <div className="inline">
          <button
            type="button"
            className="subtle"
            onClick={() => {
              setDraft(marks)
              setError('')
            }}
          >
            <RotateCcw size={16} />
            Reset
          </button>
          <button className="primary">
            <Save size={17} />
            Save attendance
          </button>
        </div>
      </div>
    </form>
  )
}
