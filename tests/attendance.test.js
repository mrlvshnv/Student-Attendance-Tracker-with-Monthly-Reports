import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse } from 'csv-parse/sync'
import {
  saveRoll,
  summarise,
  countMarks,
  classOverview,
  missedDays,
  monthRange,
  percentage,
  reportCsv,
  matches,
} from '../Review-1/src/attendance.js'

const dates = monthRange('2024-02')
const row = { id: 'A1', section: 'A', name: 'Rao, "Sai"' }
const records = {
  '2024-01-31': { A1: 'Absent' },
  '2024-02-01': { A1: 'Present' },
  '2024-02-02': { A1: 'Present' },
  '2024-02-03': { A1: 'Leave' },
  '2024-02-04': { A2: 'Absent' },
  '2024-02-05': { A1: 'Absent', B1: 'Present' },
  '2024-02-29': { A1: 'Present' },
  '2024-03-01': { A1: 'Absent' },
}
test('leap day and both month boundaries are handled locally', () => {
  assert.deepEqual(dates, ['2024-02-01', '2024-02-29'])
  assert.deepEqual(monthRange('2026-12'), ['2026-12-01', '2026-12-31'])
  assert.equal(summarise(records, 'A1', ...dates).history.length, 5)
})
test('75% passes, leave and missing marks are excluded', () => {
  const stats = summarise(records, 'A1', ...dates)
  assert.equal(stats.rate, 75)
  assert.equal(stats.low, false)
  assert.equal(stats.Leave, 1)
})
test('missed days exclude leave, unmarked days and other students without changing the report', () => {
  const summary = summarise(records, row.id, ...dates)
  const before = structuredClone(summary)
  const csv = reportCsv([{ student: row, summary }], ...dates)
  assert.deepEqual(missedDays(summary.history), [{ date: '2024-02-05', status: 'Absent' }])
  assert.deepEqual(summary, before)
  assert.equal(summary.Present + summary.Absent, 4)
  assert.equal(summary.rate, 75)
  assert.equal(summary.low, false)
  assert.equal(reportCsv([{ student: row, summary }], ...dates), csv)
})
test('missed days follow corrections and preserve newest-first order within the selected range', () => {
  const corrected = saveRoll(records, '2024-02-01', { A1: 'Absent' })
  const summary = summarise(corrected, row.id, ...dates)
  assert.deepEqual(
    missedDays(summary.history).map((day) => day.date),
    ['2024-02-05', '2024-02-01']
  )
  assert.equal(summary.rate, 50)
  assert.equal(summary.low, true)
})
test('no history, leave-only and perfect attendance have no missed days', () => {
  for (const day of ['2024-02-04', '2024-02-03', '2024-02-02']) {
    assert.deepEqual(missedDays(summarise(records, row.id, day, day).history), [])
  }
})
test('correction flags the new value while leaving other sections and prior state alone', () => {
  const next = saveRoll(records, '2024-02-01', { A1: 'Absent' })
  assert.equal(summarise(next, 'A1', ...dates).rate, 50)
  assert.equal(summarise(next, 'A1', ...dates).low, true)
  assert.equal(records['2024-02-01'].A1, 'Present')
  assert.equal(saveRoll(records, '2024-02-05', { A1: 'Present' })['2024-02-05'].B1, 'Present')
})
test('leave-only and blank dates have no warning or denominator', () => {
  for (const id of ['A1', 'Missing']) {
    const s = summarise(records, id, '2024-02-03', '2024-02-03')
    assert.equal(s.rate, null)
    assert.equal(percentage(s.rate), '—')
    assert.equal(s.low, false)
  }
})
test('bulk totals ignore unmarked records, search ignores case and whitespace', () => {
  assert.deepEqual(countMarks(['Present', 'Present', 'Absent', 'Leave', undefined]), {
    Present: 2,
    Absent: 1,
    Leave: 1,
  })
  assert.ok(matches(row, '  rao'))
  assert.ok(matches(row, 'a1'))
})

const group = [row, { id: 'A2' }]
const today = '2026-02-02'
const friday = '2026-01-30'
const rolls = {
  [today]: { A1: 'Present', A2: 'Leave', B1: 'Absent' },
  '2026-02-03': { A1: 'Absent', A2: 'Absent' },
  '2026-02-01': { B1: 'Present' },
  '2026-01-31': {},
  [friday]: { A1: 'Absent', A2: 'Leave' },
  '2026-01-29': { A1: 'Present', A2: 'Present' },
}
test('the last class can cross a month boundary and have zero present students', () => {
  const { days, counts, changes } = classOverview(rolls, group, today)
  assert.deepEqual(
    days.map((day) => day.date),
    ['2026-01-29', friday, today]
  )
  assert.equal(counts.Absent, 0)
  assert.deepEqual(changes, {
    Present: { date: friday, change: 1 },
    Absent: { date: friday, change: -1 },
    Leave: { date: friday, change: 0 },
  })
  const other = classOverview(rolls, [{ id: 'B1' }], today)
  assert.deepEqual(other.changes.Absent, { date: '2026-02-01', change: 1 })
})
test('missing or incomplete rolls never imply a change in attendance', () => {
  for (const data of [
    {},
    { [today]: rolls[today] },
    { ...rolls, [today]: { B1: 'Present' } },
    { ...rolls, [today]: { A1: 'Present' } },
    { ...rolls, [friday]: { A1: 'Absent' } },
  ]) {
    assert.deepEqual(classOverview(data, group, today).changes, {})
  }
  assert.equal(classOverview(rolls, group, '2026-02-01').counts.Absent, 0)
})
test('correcting the previous roll recalculates the comparison without changing today', () => {
  const corrected = saveRoll(rolls, friday, { A1: 'Present' })
  const result = classOverview(corrected, group, today)
  assert.equal(result.changes.Present.change, 0)
  assert.equal(result.changes.Absent.change, 0)
  assert.deepEqual(result.counts, classOverview(rolls, group, today).counts)
  assert.equal(rolls[friday].A1, 'Absent')
})

test('CSV includes exactly the supplied filtered rows, dates and quoted names', () => {
  const summary = summarise(records, 'A1', ...dates)
  const out = parse(reportCsv([{ student: row, summary }], ...dates), { columns: true })
  assert.equal(out.length, 1)
  assert.equal(out[0].Student, row.name)
  assert.equal(out[0].From, dates[0])
  assert.equal(out[0].To, dates[1])
  assert.equal(out[0]['Attendance %'], '75.0')
  assert.equal(out[0]['Below 75%'], 'No')
})
