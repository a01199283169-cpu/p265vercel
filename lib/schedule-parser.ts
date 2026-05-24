import * as XLSX from "xlsx"

import type { GvizResponse, ScheduleEvent } from "./schedule-types"

/** gviz JSONP 래퍼 제거 후 파싱 */
export function parseGvizResponse(text: string): GvizResponse {
  const jsonText = text.replace(/^[^{]*/, "").replace(/\);?\s*$/, "")
  return JSON.parse(jsonText) as GvizResponse
}

/** gviz 셀 값 추출 (포맷값 우선) */
function cellValue(cell: { v: unknown; f?: string } | null): unknown {
  if (!cell) return null
  return cell.f ?? cell.v
}

/** 날짜를 YYYY-MM-DD 문자열로 변환 */
function toDateString(value: unknown): string {
  if (value instanceof Date) {
    const y = value.getFullYear()
    const m = String(value.getMonth() + 1).padStart(2, "0")
    const d = String(value.getDate()).padStart(2, "0")
    return `${y}-${m}-${d}`
  }

  const str = String(value ?? "").trim()
  const match = str.match(/(\d{4})[-./]\s*(\d{1,2})[-./]\s*(\d{1,2})/)
  if (match) {
    const [, y, mo, da] = match
    return `${y}-${mo.padStart(2, "0")}-${da.padStart(2, "0")}`
  }

  return str.slice(0, 10)
}

/** 시간 문자열 정규화 */
function normalizeTime(value: unknown): { time: string; isAllDay: boolean } {
  const str = String(value ?? "").trim()

  if (!str || str === "종일" || str.includes("종일")) {
    return { time: "종일", isAllDay: true }
  }

  if (value instanceof Date) {
    const h = String(value.getHours()).padStart(2, "0")
    const min = String(value.getMinutes()).padStart(2, "0")
    return { time: `${h}:${min}`, isAllDay: false }
  }

  const timeMatch = str.match(/(\d{1,2}):(\d{2})/)
  if (timeMatch) {
    const [, h, min] = timeMatch
    return { time: `${h.padStart(2, "0")}:${min}`, isAllDay: false }
  }

  return { time: str, isAllDay: false }
}

/** 완료 상태 boolean 변환 */
function parseCompleted(value: unknown): boolean {
  if (typeof value === "boolean") return value
  const str = String(value ?? "").trim().toLowerCase()
  return str === "true" || str === "yes" || str === "완료" || str === "1"
}

/** 원시 행 배열 → ScheduleEvent 변환 */
export function parseRawRows(rows: unknown[][]): ScheduleEvent[] {
  const events: ScheduleEvent[] = []

  for (const row of rows) {
    if (!row || row.length < 4) continue

    const dateStr = toDateString(row[0])
    const title = String(row[3] ?? "").trim()

    // 헤더 행·빈 행 스킵
    if (!dateStr || dateStr.includes("날짜") || !title) continue
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) continue

    const { time, isAllDay } = normalizeTime(row[2])
    const department = String(row[4] ?? "").trim() || "-"

    events.push({
      id: `${dateStr}-${time}-${title.slice(0, 20)}`,
      date: dateStr,
      dayOfWeek: String(row[1] ?? "").trim(),
      time,
      title,
      department,
      isCompleted: parseCompleted(row[5]),
      note: String(row[6] ?? "").trim(),
      isAllDay,
      isHoliday: department === "-" || title.includes("공휴일"),
    })
  }

  return events.sort((a, b) => {
    const dateCmp = a.date.localeCompare(b.date)
    if (dateCmp !== 0) return dateCmp
    if (a.isAllDay && !b.isAllDay) return -1
    if (!a.isAllDay && b.isAllDay) return 1
    return a.time.localeCompare(b.time)
  })
}

/** gviz API 응답 → ScheduleEvent[] */
export function parseGvizEvents(response: GvizResponse): ScheduleEvent[] {
  const rows = response.table.rows.map((row) =>
    row.c.map((cell) => cellValue(cell))
  )
  return parseRawRows(rows)
}

/** 로컬 xlsx 파일 → ScheduleEvent[] */
export function parseXlsxBuffer(buffer: Buffer): ScheduleEvent[] {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: false,
    dateNF: "yyyy-mm-dd",
  }) as unknown[][]
  return parseRawRows(rows)
}
