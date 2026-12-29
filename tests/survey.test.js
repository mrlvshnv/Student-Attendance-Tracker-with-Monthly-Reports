import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { questions, readExport, describe, submissionDay } from '../Review-1/survey/results.js'

const sample = readFileSync(
  new URL('../Review-1/survey/SIMULATED-200.csv', import.meta.url),
  'utf8'
)

test('sample cannot be used by the real analysis command', () => {
  assert.throws(() => readExport(sample), /Unexpected CSV/)
  const data = readExport(sample, true)
  assert.equal(data.rows.length, 200)
  assert.equal(data.rows.filter((r) => r[0] === 'KL University').length, 20)
  assert.equal(data.excluded, 0)
  assert.match(describe(data, true).article, /SIMULATED EXAMPLE ONLY/)
})
test('analysis counts invalid choices and uses one complete response without timestamp', () => {
  const lines = [
    ['Timestamp', ...questions.map(([q]) => q)],
    ...['2024-06-20 08:30:00', '2024-06-21 08:00:00', '2024-06-22 09:00:00'].map((stamp, i) => [
      stamp,
      ...questions.map(([, values]) => (i === 0 ? 'INVALID' : values[i])),
    ]),
  ]
  const csv = lines.map((row) => row.map((value) => JSON.stringify(value)).join(',')).join('\n')
  const data = readExport(csv)
  assert.equal(data.excluded, 1)
  const { article } = describe(data)
  const persona = article.split('Checking method')[1].split('###')[0]
  assert.ok(persona.includes(questions[1][1][1]))
  assert.ok(!persona.includes(questions[1][1][2]))
  assert.ok(!persona.includes(questions[0][1][1]))
  assert.ok(article.includes('tied at'))
})
test('date filters include both endpoints and keep contact details out of output', () => {
  const columns = ['Timestamp', 'Email Address', ...questions.map(([title]) => title)]
  const answers = questions.map(([, values]) => values[0])
  const dates = [
    '2024-06-19 23:59:59',
    '2024-06-20 00:00:00',
    '2024-06-22 23:59:59',
    '2024-06-23 00:00:00',
  ]
  const rows = dates.map((d) => [d, 'fixture@example.invalid', ...answers])
  const csv = [columns, ...rows]
    .map((line) => line.map((v) => JSON.stringify(v)).join(','))
    .join('\n')
  const input = readExport(csv, false, { from: '2024-06-20', to: '2024-06-22' })
  assert.equal(input.rows.length, 2)
  assert.equal(input.outside, 2)
  assert.equal(input.repeated, 1)
  assert.equal(input.firstDay, '2024-06-20')
  assert.equal(input.lastDay, '2024-06-22')
  assert.ok(!JSON.stringify([input, describe(input)]).includes('fixture@'))
  assert.throws(() => readExport(csv, false, { from: '2025-01-01', to: '2025-01-02' }), /No valid/)
})
test('invalid timestamps fail and slash formats respect the selected date order', () => {
  assert.equal(submissionDay('4/3/2024 3:00:01 PM'), '2024-03-04')
  assert.equal(submissionDay('4/3/2024 3:00:01 PM', 'MDY'), '2024-04-03')
  assert.equal(submissionDay('2026-02-29 13:00:00'), null)
  assert.equal(submissionDay('2026-02-28 24:01:00'), null)
  assert.equal(submissionDay('bad'), null)
})
test('CSV must match the published questions and include valid responses', () => {
  assert.throws(() => readExport('Timestamp,extra\n1,value'))
  const header = ['Timestamp', ...questions.map(([q]) => q)].map((q) => JSON.stringify(q)).join(',')
  assert.throws(() => readExport(header), /No valid responses/)
})
