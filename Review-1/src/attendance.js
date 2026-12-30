export const statuses = ['Present', 'Absent', 'Leave']
export const minimum = 75

// Calendar dates are local ISO keys. UTC conversion can change the day in India.
export function dateKey(date) {
  const pad = (value) => String(value).padStart(2, '0')
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
}
/** @param {string} key @param {Intl.DateTimeFormatOptions} [options] */
export function formatDate(key, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Date(key + 'T12:00:00').toLocaleDateString('en-GB', options)
}
export function monthRange(month) {
  const [year, number] = month.split('-').map(Number)
  return [month + '-01', dateKey(new Date(year, number, 0))]
}
export function percentage(rate) {
  return rate == null ? '—' : Number(rate.toFixed(1)) + '%'
}
export function countMarks(values) {
  const totals = { Present: 0, Absent: 0, Leave: 0 }
  for (const mark of values) if (statuses.includes(mark)) totals[mark]++
  return totals
}
export function classOverview(records, group, today) {
  const days = Object.keys(records)
    .filter((date) => date <= today)
    .sort()
    .map((date) => ({ date, ...countMarks(group.map(({ id }) => records[date][id])) }))
    .filter((day) => statuses.some((status) => day[status] > 0))

  const latest = days.at(-1)
  const previous = days.at(-2)
  const current = latest?.date === today ? latest : undefined
  const counts = current ?? countMarks([])

  // A missing mark could look like a drop. Compare only two complete rolls.
  const complete = (day) => day && day.Present + day.Absent + day.Leave === group.length
  const changes = {}
  if (complete(current) && complete(previous)) {
    for (const status of statuses) {
      changes[status] = { date: previous.date, change: current[status] - previous[status] }
    }
  }
  return { days, counts, changes }
}
export function summarise(records, id, start, end) {
  const history = Object.keys(records)
    .filter((day) => day >= start && day <= end && records[day][id])
    .sort()
    .reverse()
    .map((date) => ({ date, status: records[date][id] }))
  const totals = countMarks(history.map((d) => d.status))
  const counted = totals.Present + totals.Absent
  const rate = counted ? (totals.Present * 100) / counted : null
  return { ...totals, rate, low: rate !== null && rate < minimum, history }
}
/** @param {import('./model').Day[]} history */
export function missedDays(history) {
  // Filter after summarising so leave and unmarked days never count as absences.
  return history.filter((day) => day.status === 'Absent')
}
export function saveRoll(records, day, marks) {
  // Keep other classes' marks for this date and never mutate a previous render.
  return { ...records, [day]: { ...records[day], ...marks } }
}
export function matches(student, query) {
  return (student.name + ' ' + student.id).toLowerCase().includes(query.trim().toLowerCase())
}
export function reportCsv(rows, start, end) {
  function escape(value) {
    let text = String(value)
    if (/^[=+@-]/.test(text)) text = "'" + text
    return '"' + text.replaceAll('"', '""') + '"'
  }
  const headers = [
    'Class',
    'Student ID',
    'Student',
    'From',
    'To',
    ...statuses,
    'Attendance %',
    'Below 75%',
  ]
  const data = rows.map(({ student: s, summary: t }) => [
    s.section,
    s.id,
    s.name,
    start,
    end,
    t.Present,
    t.Absent,
    t.Leave,
    t.rate == null ? '' : t.rate.toFixed(1),
    t.rate == null ? 'N/A' : t.low ? 'Yes' : 'No',
  ])
  return [headers, ...data].map((row) => row.map(escape).join(',')).join('\r\n')
}
