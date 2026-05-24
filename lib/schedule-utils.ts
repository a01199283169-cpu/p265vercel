import type { ScheduleEvent, ScheduleFilters } from "./schedule-types"

/** 부서별 색상 팔레트 (Badge 배경용) */
const DEPARTMENT_COLORS: Record<string, string> = {
  "경영 기획팀": "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
  "영업 1팀": "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
  "IT 기술팀": "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200",
  "구매/법무팀": "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200",
  "디자인/개발팀": "bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-200",
  마케팅팀: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-200",
  "인사 총무팀": "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
  "재무 회계팀": "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200",
  개발팀: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200",
  "전 부서": "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  "영업/마케팅팀": "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200",
  "생산/물류팀": "bg-lime-100 text-lime-800 dark:bg-lime-900/40 dark:text-lime-200",
  "생산/재고팀": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  "해외 사업팀": "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200",
  "-": "bg-muted text-muted-foreground",
  나: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200",
}

const FALLBACK_COLOR =
  "bg-secondary text-secondary-foreground"

/** 부서 Badge 클래스 반환 */
export function getDepartmentColor(department: string): string {
  return DEPARTMENT_COLORS[department] ?? FALLBACK_COLOR
}

/** 고유 부서 목록 추출 */
export function getUniqueDepartments(events: ScheduleEvent[]): string[] {
  return [...new Set(events.map((e) => e.department))].sort((a, b) =>
    a.localeCompare(b, "ko")
  )
}

/** 필터 적용 */
export function filterEvents(
  events: ScheduleEvent[],
  filters: ScheduleFilters
): ScheduleEvent[] {
  return events.filter((event) => {
    if (filters.department !== "all" && event.department !== filters.department) {
      return false
    }

    if (filters.status === "completed" && !event.isCompleted) return false
    if (filters.status === "pending" && event.isCompleted) return false

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase()
      const haystack = [event.title, event.note, event.department, event.dayOfWeek]
        .join(" ")
        .toLowerCase()
      if (!haystack.includes(q)) return false
    }

    return true
  })
}

/** KPI 요약 통계 */
export function getScheduleStats(events: ScheduleEvent[]) {
  const completed = events.filter((e) => e.isCompleted).length
  const pending = events.length - completed
  const departments = getUniqueDepartments(events).filter((d) => d !== "-").length

  // 12월 기준 "이번 주" — 현재 날짜가 12월이면 해당 주, 아니면 전체 12월 첫 주
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay() + 1) // 월요일
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)

  const weekStartStr = formatDateISO(weekStart)
  const weekEndStr = formatDateISO(weekEnd)

  const thisWeek = events.filter(
    (e) => e.date >= weekStartStr && e.date <= weekEndStr
  ).length

  return {
    total: events.length,
    completed,
    pending,
    completionRate: events.length
      ? Math.round((completed / events.length) * 100)
      : 0,
    thisWeek,
    departments,
  }
}

/** Date → YYYY-MM-DD */
export function formatDateISO(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

/** 날짜 표시 (예: 12월 1일 월요일) */
export function formatDateLabel(dateStr: string, dayOfWeek?: string): string {
  const [, month, day] = dateStr.split("-")
  const dayLabel = dayOfWeek ? ` ${dayOfWeek}` : ""
  return `${Number(month)}월 ${Number(day)}일${dayLabel}`
}

/** 날짜별 그룹핑 */
export function groupEventsByDate(
  events: ScheduleEvent[]
): Map<string, ScheduleEvent[]> {
  const map = new Map<string, ScheduleEvent[]>()
  for (const event of events) {
    const list = map.get(event.date) ?? []
    list.push(event)
    map.set(event.date, list)
  }
  return map
}

/** 동기화 시각 포맷 */
export function formatFetchedAt(iso: string): string {
  return new Date(iso).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}
