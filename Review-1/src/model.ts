export type Status = 'Present' | 'Absent' | 'Leave'
export type Student = { id: string; name: string; section: string }
export type Roll = Partial<Record<string, Status>>
export type Day = { date: string; status: Status }
export type Summary = {
  Present: number
  Absent: number
  Leave: number
  rate: number | null
  low: boolean
  history: Day[]
}
