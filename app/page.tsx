import { Suspense } from "react"

import { ScheduleDashboard } from "@/components/dashboard/schedule-dashboard"
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"
import { fetchScheduleEvents } from "@/lib/sheets-client"

/** 서버에서 Sheets 데이터 fetch → 클라이언트 대시보드에 전달 */
export default async function DashboardPage() {
  const result = await fetchScheduleEvents()

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ScheduleDashboard result={result} />
    </Suspense>
  )
}
