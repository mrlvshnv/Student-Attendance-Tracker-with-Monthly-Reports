import { useState } from 'react'
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom'
import {
  CalendarDays,
  Plus,
  Users,
  UserCheck,
  UserMinus,
  Clock3,
  TriangleAlert,
  ArrowRight,
  Download,
  ChevronLeft,
  CheckCircle2,
  X,
  Percent,
} from 'lucide-react'
import { useAuth } from './AuthContext'
import {
  countMarks,
  formatDate,
  monthRange,
  percentage,
  reportCsv,
  summarise,
  statuses,
} from './attendance'
import { sections } from './data/demo'
import SummaryCard from './components/SummaryCard'
import AttendanceForm from './components/AttendanceForm'
import Trend from './components/Trend'
import { Identity } from './components/StudentRow'
import Register, { Rows } from './components/Register'

const formula = 'Present ÷ (present + absent). Leave and unmarked days are excluded.'
const icons = [UserCheck, UserMinus, Clock3]

function Heading({ title, subtitle, children }) {
  return (
    <div className="heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="actions">{children}</div>
    </div>
  )
}
function useRegister() {
  const { group, today, records } = useOutletContext()
  const start = today.slice(0, 7) + '-01'
  return group.map((student) => ({
    student,
    status: records[today]?.[student.id],
    summary: summarise(records, student.id, start, today),
  }))
}

export function Dashboard() {
  const { picker, records, group, today } = useOutletContext()
  const rows = useRegister()
  const low = rows.filter((r) => r.summary.low).sort((a, b) => a.summary.rate - b.summary.rate)
  const [params, setParams] = useSearchParams()
  const saved = params.get('saved')
  const days = Object.keys(records)
    .sort()
    .filter((date) => group.some((s) => records[date][s.id]))
    .map((date) => ({ date, ...countMarks(group.map((s) => records[date][s.id])) }))
  const counts = countMarks(rows.map((r) => r.status))
  return (
    <>
      <Heading
        title="Class overview"
        subtitle={
          <>
            <CalendarDays size={16} />
            {formatDate(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </>
        }
      >
        {picker}
        <Link className="primary" to="/mark-attendance">
          <Plus size={19} />
          Mark attendance
        </Link>
      </Heading>
      {saved && records[saved] && (
        <div className="notice" role="status">
          <CheckCircle2 size={18} />
          Attendance saved for {formatDate(saved)} in this session.
          <button aria-label="Dismiss message" onClick={() => setParams({}, { replace: true })}>
            <X size={16} />
          </button>
        </div>
      )}
      <section className="cards" aria-label="Daily totals">
        <SummaryCard
          label="Total students"
          icon={Users}
          value={group.length}
          color="Total"
          description="Students in the selected class. Choose another class above to switch rosters."
        />
        {statuses.map((s, i) => (
          <SummaryCard
            key={s}
            label={s === 'Leave' ? 'On leave' : s}
            icon={icons[i]}
            color={s}
            value={counts[s]}
            note={percentage((counts[s] * 100) / group.length)}
            trend={days.slice(-10).map((d) => d[s])}
            description="Share of the class today. The line shows counts for the last 10 classes."
          />
        ))}
      </section>
      <div className="insights">
        <Trend days={days} size={group.length} />
        <section className="panel low">
          <div className="between">
            <h2>
              <TriangleAlert size={19} />
              Low attendance <span className="badge">{low.length}</span>
            </h2>
            <Link className="textlink" to="/reports?low=1">
              View all <ArrowRight size={15} />
            </Link>
          </div>
          <p>Below 75% this month</p>
          <div className="risklist">
            {low.slice(0, 4).map(({ student, summary }) => (
              <Link key={student.id} to={'/students/' + student.id}>
                <Identity student={student} />
                <b>{percentage(summary.rate)}</b>
              </Link>
            ))}
            {!low.length && <p className="empty">No students below 75%.</p>}
          </div>
        </section>
      </div>
      <Register rows={rows} />
    </>
  )
}

export function MarkPage() {
  const { today, picker, section, group, records, save } = useOutletContext()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const selected = params.get('date') || today
  const valid =
    /^\d{4}-\d{2}-\d{2}$/.test(selected) &&
    selected <= today &&
    Number.isFinite(Date.parse(selected)) &&
    new Date(selected).toISOString().startsWith(selected)
  const date = valid ? selected : today
  const marks = Object.fromEntries(
    group.filter((s) => records[date]?.[s.id]).map((s) => [s.id, records[date][s.id]])
  )
  return (
    <>
      <Heading
        title="Mark attendance"
        subtitle="Save before changing the class or date. Unsaved changes will reset."
      >
        {picker}
        <input
          type="date"
          aria-label="Attendance date"
          value={date}
          max={today}
          onChange={(e) => {
            if (e.target.validity.valid) setParams({ date: e.target.value }, { replace: true })
          }}
        />
      </Heading>
      <AttendanceForm
        key={section + date}
        students={group}
        marks={marks}
        onSave={(draft) => {
          save(date, draft)
          navigate('/?saved=' + date)
        }}
      />
    </>
  )
}

function download(rows, start, end, section) {
  const csv = reportCsv(rows, start, end)
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = ['Rollmark', section, start, end].join('_') + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Reports() {
  const { today, records, self, group, section, picker } = useOutletContext()
  const [params, setParams] = useSearchParams()
  const low = params.get('low') === '1'
  const [studentId, setStudent] = useState('')
  const [month, setMonth] = useState(today.slice(0, 7))
  const [[start, end], setRange] = useState([month + '-01', today])
  function changeMonth(next) {
    if (!next || next > today.slice(0, 7)) return
    setMonth(next)
    const [first, last] = monthRange(next)
    setRange([first, last > today ? today : last])
  }
  const valid = start && end && start <= end && end <= today
  const rows = valid
    ? group
        .filter((s) => !studentId || s.id === studentId)
        .map((student) => ({ student, summary: summarise(records, student.id, start, end) }))
        .filter((item) => !low || item.summary.low)
    : []
  const anyDates = rows.some((r) => r.summary.history.length)
  return (
    <>
      <Heading title="Monthly reports" subtitle={formula}>
        {picker}
        <button
          disabled={!anyDates}
          className="primary"
          onClick={() => download(rows, start, end, section)}
        >
          <Download size={17} />
          Export CSV
        </button>
      </Heading>
      <section className="panel register">
        <div className="filters">
          <label>
            Month
            <input
              type="month"
              max={today.slice(0, 7)}
              value={month}
              onChange={(e) => changeMonth(e.target.value)}
            />
          </label>
          <label>
            From
            <input
              type="date"
              max={today}
              value={start}
              onChange={(e) => {
                setMonth('')
                setRange([e.target.value, end])
              }}
            />
          </label>
          <label>
            To
            <input
              type="date"
              max={today}
              value={end}
              onChange={(e) => {
                setMonth('')
                setRange([start, e.target.value])
              }}
            />
          </label>
          {!self && (
            <label>
              Student
              <select value={studentId} onChange={(e) => setStudent(e.target.value)}>
                <option value="">All students</option>
                {group.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="checkbox">
            <input
              type="checkbox"
              checked={low}
              onChange={() => setParams(low ? {} : { low: '1' })}
            />
            Below 75%
          </label>
          <button
            className="textlink"
            onClick={() => {
              changeMonth(today.slice(0, 7))
              setStudent('')
              setParams({})
            }}
          >
            Reset
          </button>
        </div>
        {!valid ? (
          <p role="alert" className="empty">
            Select a valid start and end date up to today.
          </p>
        ) : rows.length && !anyDates ? (
          <p className="empty">No attendance recorded in this period.</p>
        ) : (
          <Rows report rows={rows} />
        )}
      </section>
    </>
  )
}

export function Directory() {
  const { picker, section, students, setSection } = useOutletContext()
  const { user } = useAuth()
  const rows = useRegister()
  const admin = user.role === 'Admin'
  return (
    <>
      <Heading
        title={admin ? 'Classes' : 'Students'}
        subtitle="Select a student to see their daily history."
      >
        {picker}
      </Heading>
      {admin && (
        <div className="classlist">
          {sections.map((name) => (
            <button
              key={name}
              className="panel"
              aria-pressed={name === section}
              onClick={() => setSection(name)}
            >
              {name} · {students.filter((s) => s.section === name).length} students
            </button>
          ))}
        </div>
      )}
      <Register key={section} title={section + ' roster'} rows={rows} />
    </>
  )
}

export function StudentPage() {
  const { studentId } = useParams()
  const { self, today, students, group, records } = useOutletContext()
  const [month, setMonth] = useState(today.slice(0, 7))
  const student = self ? group[0] : students.find((s) => s.id === studentId)
  if (!student || (self && studentId && student.id !== studentId)) return <NotFound />
  const stats = summarise(records, student.id, ...monthRange(month))
  return (
    <>
      {!self && (
        <Link className="textlink" to="/students">
          <ChevronLeft size={18} />
          Students
        </Link>
      )}
      <Heading title={student.name} subtitle={student.id}>
        <input
          aria-label="Student month"
          type="month"
          value={month}
          max={today.slice(0, 7)}
          onChange={(e) => {
            if (e.target.value && e.target.validity.valid) setMonth(e.target.value)
          }}
        />
      </Heading>
      <section className="cards">
        <SummaryCard
          label="Attendance"
          value={percentage(stats.rate)}
          icon={Percent}
          color="Total"
          description={formula}
        />
        {statuses.map((s, i) => (
          <SummaryCard
            key={s}
            label={s}
            value={stats[s]}
            color={s}
            icon={icons[i]}
            description={'Days marked ' + s.toLowerCase() + ' in the selected month.'}
          />
        ))}
      </section>
      {stats.low && (
        <div className="notice warn">
          <TriangleAlert size={17} />
          Attendance is below the 75% requirement.
        </div>
      )}
      <section className="panel history">
        <h2>Daily history</h2>
        <p>{formula}</p>
        {stats.history.map((d) => (
          <div className="between" key={d.date}>
            {formatDate(d.date)}
            <span className={'pill ' + d.status}>{d.status}</span>
          </div>
        ))}
        {!stats.history.length && <p className="empty">No marks this month.</p>}
      </section>
    </>
  )
}

export function NotFound() {
  return (
    <section className="panel empty">
      <h1>Page unavailable</h1>
      <p>Check the address or switch accounts.</p>
      <Link className="textlink" to="/">
        Back to overview
      </Link>
    </section>
  )
}
