import { writeFileSync } from 'node:fs'
import { questions, describe, readExport } from './results.js'

// Reproducible fixtures. The institution mix and answers are invented.
let seed = 42
function choose(values) {
  seed = (seed * 16807) % 2147483647
  return values[seed % values.length]
}
const csv = [['SYNTHETIC_ONLY', 'Sample ID', ...questions.map(([q]) => q)]]
for (let i = 0; i < 200; i++) {
  const answer = questions.map(([, options]) => choose(options))
  answer[0] = i % 10 === 0 ? 'KL University' : choose(questions[0][1].slice(1))
  if (answer[1] === 'I do not check') {
    answer[2] = 'Never'
    answer[4] = 'I have not checked'
  } else {
    answer[2] = choose(questions[2][1].slice(0, -1))
    answer[4] = choose(questions[4][1].slice(0, -1))
  }
  csv.push(['SIMULATED', 'TEST-' + (i + 1), ...answer])
}
const content = csv
  .map((row) => row.map((v) => '"' + v.replaceAll('"', '""') + '"').join(','))
  .join('\r\n')
const summary = describe(readExport(content, true), true)
writeFileSync(new URL('SIMULATED-200.csv', import.meta.url), content)
writeFileSync(
  new URL('SIMULATED-summary.md', import.meta.url),
  summary.article + '\n\n' + summary.table + '\n'
)
console.log('Wrote 200 labelled test fixtures. No real responses.')
