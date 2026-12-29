import names from './students.json'
import { dateKey } from '../attendance.js'

export const sections = Object.keys(names)
export const roster = Object.entries(names).flatMap(([section, list]) =>
  list.map((name, i) => ({ name, section, id: section + '-' + String(i + 1).padStart(3, '0') }))
)

// Deterministic fictional registers for a rolling demo. No survey data is used.
export function seedRecords(today) {
  const records = {}
  const date = new Date(today + 'T12:00:00')
  for (let i = 0; i < 55; date.setDate(date.getDate() - 1)) {
    if (i && date.getDay() === 0) continue
    const roll = {}
    for (const section of sections) {
      const list = roster.filter((s) => s.section === section)
      const phase = section === sections[0] ? 0 : 3
      const absences = [4, 6, 3, 5, 2, 7, 4, 3, 5, 4, 2][(i + phase) % 11]
      const leaves = [2, 1, 2, 3, 1, 2, 1][(i + phase) % 7]
      const priority = [2, 7, 14, 19].slice(0, phase ? 3 : 4)
      const missed = priority
        .filter((_, index) => (i * 7 + index * 6) % 19 < [9, 8, 7, 6][index])
        .slice(0, absences)
      const others = list.map((_, j) => j).filter((n) => !priority.includes(n))
      const start = (i * 5 + phase) % others.length
      const ordered = [...others.slice(start), ...others.slice(0, start)]
      const absent = [...missed, ...ordered.slice(0, absences - missed.length)]
      const leave = ordered.slice(-leaves)
      list.forEach(({ id }, n) => {
        roll[id] = absent.includes(n) ? 'Absent' : leave.includes(n) ? 'Leave' : 'Present'
      })
    }
    records[dateKey(date)] = roll
    i++
  }
  return records
}
