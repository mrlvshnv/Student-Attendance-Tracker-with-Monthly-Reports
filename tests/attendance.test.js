import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse } from 'csv-parse/sync'
import {
  saveRoll,
  summarise,
  countMarks,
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
