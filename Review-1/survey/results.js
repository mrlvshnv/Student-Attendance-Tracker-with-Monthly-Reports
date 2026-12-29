import { parse } from 'csv-parse/sync'
import { readFileSync } from 'node:fs'
export const questions = Object.entries(
  JSON.parse(readFileSync(new URL('questions.json', import.meta.url), 'utf8'))
)

// Read the displayed calendar date in the response sheet's timezone. Never
// convert or write back the original timestamp. Slash dates need an explicit order.
export function submissionDay(value, order = 'DMY') {
  const match =
    /^(\d{1,4})([-/])(\d{1,2})\2(\d{1,4})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(AM|PM))?$/i.exec(
      value
    )
  if (!match) return null
  const [, a, separator, b, c, h, m, s = '0', ampm] = match
  if (Number(h) > (ampm ? 12 : 23) || (ampm && Number(h) < 1) || Number(m) > 59 || Number(s) > 59)
    return null
  const [year, month, day] = separator === '-' ? [a, b, c] : order === 'DMY' ? [c, b, a] : [c, a, b]
  if (year.length !== 4 || day.length > 2) return null
  const key = [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-')
  const parsed = new Date(key + 'T00:00:00Z')
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === key ? key : null
}

export function readExport(csv, simulation = false, options = {}) {
  const { from, to, order = 'DMY' } = options
  if (!['DMY', 'MDY'].includes(order)) throw Error('Choose DMY or MDY for slash dates.')
  if (
    (from || to) &&
    (!from || !to || [from, to].some((d) => submissionDay(d + ' 00:00') !== d) || from > to)
  )
    throw Error('Supply a valid inclusive range in YYYY-MM-DD order.')
  const [header = [], ...data] = parse(csv, { bom: true, skip_empty_lines: true, trim: true })
  const hasEmail = !simulation && /^email address$/i.test(header[1] || '')
  const source = simulation
    ? ['SYNTHETIC_ONLY', 'Sample ID']
    : hasEmail
      ? ['Timestamp', header[1]]
      : ['Timestamp']
  const expected = [...source, ...questions.map(([title]) => title)]
  if (header.length !== expected.length || expected.some((key, i) => header[i] !== key)) {
    throw Error(
      'Unexpected CSV. Use the original English Forms response sheet with Timestamp and the seven unchanged questions. Sample files only work with npm run sample.'
    )
  }
  const rows = []
  let excluded = 0
  let outside = 0
  const days = []
  const seen = new Set()
  let repeated = 0
  for (const line of data) {
    const answers = line.slice(source.length)
    const date = simulation ? null : submissionDay(line[0], order)
    if (!simulation && !date) {
      excluded++
      continue
    }
    if (date && from && (date < from || date > to)) {
      outside++
      continue
    }
    if (
      !line[0] ||
      (simulation && line[0] !== 'SIMULATED') ||
      questions.some(([, options], i) => !options.includes(answers[i]))
    )
      excluded++
    else {
      if (date) days.push(date)
      if (hasEmail && line[1]) {
        const email = line[1].trim().toLowerCase()
        if (seen.has(email)) repeated++
        seen.add(email)
      }
      rows.push(answers)
    }
  }
  if (!rows.length)
    throw Error(
      'No valid responses to analyse. Invalid rows: ' +
        excluded +
        '. Outside range: ' +
        outside +
        '.'
    )
  days.sort()
  return { rows, excluded, outside, repeated, firstDay: days[0], lastDay: days.at(-1) }
}

export function describe({ rows, excluded, outside, firstDay, lastDay }, simulation = false) {
  const counts = questions.map(([, options], i) =>
    options
      .map((value) => ({
        value,
        n: rows.filter((row) => row[i] === value).length,
      }))
      .sort((a, b) => b.n - a.n)
  )
  const share = (n) => n + ' of ' + rows.length + ' (' + ((100 * n) / rows.length).toFixed(1) + '%)'
  function top(i) {
    const list = counts[i].filter((a) => a.n === counts[i][0].n)
    return (
      list.map((a) => '“' + a.value + '”').join(' and ') +
      (list.length > 1 ? ' tied at ' : ' at ') +
      share(list[0].n)
    )
  }
  const kl = rows.filter((r) => r[0] === 'KL University').length
  // Predefined selection avoids picking a convenient story. Never include campus or timestamp.
  const [, method, frequency, issue, feeling, action, feature] = rows[0]
  const heading = simulation ? 'SIMULATED EXAMPLE ONLY · No respondents' : 'Survey findings'
  const intro = simulation
    ? 'The following numbers come from a software test. They do not describe real people or institutions.'
    : 'We used a voluntary Google Form for college students aged 18 or older in Andhra Pradesh. The invitation asked for one response per person. The open link does not verify identity, enrolment or uniqueness.'
  const description = [
    '## ' + heading,
    '',
    intro +
      (firstDay
        ? ' Included submission dates run from ' +
          firstDay +
          ' through ' +
          lastDay +
          '. We excluded ' +
          outside +
          ' rows outside the selected period.'
        : ''),
    '',
    'The analysis includes ' +
      rows.length +
      ' complete records and excludes ' +
      excluded +
      ' invalid rows. ' +
      kl +
      ' selected KL University and ' +
      (rows.length - kl) +
      ' selected other AP institutions. This convenience sample cannot represent all students in Andhra Pradesh.',
    '',
    'The leading answer to the difficulty question was ' +
      top(3) +
      '. The leading priority was ' +
      top(6) +
      '. We report “No difficulty” and “None of these” on the same basis as any other choice.',
    '',
    '### Empathy map',
    '',
    '- Says — The most selected difficulty was ' +
      top(3) +
      '. These are response options, not verbatim interviews.',
    '- Does — The leading checking method was ' +
      top(1) +
      '. The leading frequency was ' +
      top(2) +
      '.',
    '- Feels — The most selected feeling was ' + top(4) + '.',
    '- Thinks — We use the priority choice as a clue to what matters. The leading selection was ' +
      top(6) +
      '. This is an interpretation.',
    '',
    '### One response, one persona',
    '',
    'We call the first complete record Student A. Checking method — ' +
      method +
      '. Frequency — ' +
      frequency +
      '. Difficulty — ' +
      issue +
      '. Feeling — ' +
      feeling +
      '. First action — ' +
      action +
      '. Priority — ' +
      feature +
      '. This describes one set of selections. We omit institution and timestamp.',
    '',
    '### What we would test next',
    '',
    [
      'Show the warning beside the exact fraction. Can the student identify when it appears?',
      'Ask the student to find a missed date in the daily history and compare it with their own record.',
      'Show the leave rule beside the totals and ask the student to predict a result.',
      'Test a correction request with a teacher. Student-initiated requests are outside the current prototype.',
      'Ask the student to export one month and reconcile it with the visible table.',
      'Ask what was missing from our options before changing the feature list.',
    ][questions[6][1].indexOf(counts[6][0].value)],
  ]
  if (counts[6][0].n === counts[6][1].n)
    description[description.length - 1] =
      'The leading priorities tie. Test both before choosing which to address first.'
  return {
    article: description.join('\n'),
    table: counts
      .map(
        (items, i) =>
          '### ' +
          questions[i][0] +
          '\n\n' +
          items.map((c) => '- ' + c.value + ' — ' + share(c.n)).join('\n')
      )
      .join('\n\n'),
  }
}
