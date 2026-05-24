/** 일정 1건의 정규화된 데이터 구조 */
export interface ScheduleEvent {
  id: string
  /** YYYY-MM-DD 형식 (직렬화·비교용) */
  date: string
  dayOfWeek: string
  /** "10:00" | "종일" */
  time: string
  title: string
  department: string
  isCompleted: boolean
  note: string
  isAllDay: boolean
  isHoliday: boolean
}

/** Google Sheets gviz API 응답 구조 */
export interface GvizResponse {
  table: {
    cols: { label: string }[]
    rows: {
      c: ({ v: unknown; f?: string } | null)[]
    }[]
  }
}

/** 일정 fetch 결과 (소스·동기화 시각 포함) */
export interface ScheduleFetchResult {
  events: ScheduleEvent[]
  source: "google-sheets" | "xlsx-fallback"
  fetchedAt: string
  error?: string
}

/** 필터 상태 */
export interface ScheduleFilters {
  search: string
  department: string
  status: "all" | "completed" | "pending"
}
