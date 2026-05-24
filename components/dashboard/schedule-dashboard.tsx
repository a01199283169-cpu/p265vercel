"use client"

import { Calendar, LayoutList, Table2 } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import * as React from "react"

import { DataSourceBanner } from "@/components/dashboard/data-source-banner"
import { ScheduleCalendarView } from "@/components/dashboard/schedule-calendar"
import { ScheduleDayDetail } from "@/components/dashboard/schedule-day-detail"
import { ScheduleFiltersBar } from "@/components/dashboard/schedule-filters"
import { ScheduleSummary } from "@/components/dashboard/schedule-summary"
import { ScheduleTable } from "@/components/dashboard/schedule-table"
import { ScheduleTimeline } from "@/components/dashboard/schedule-timeline"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  filterEvents,
  getUniqueDepartments,
} from "@/lib/schedule-utils"
import type { ScheduleFetchResult, ScheduleFilters } from "@/lib/schedule-types"

interface ScheduleDashboardProps {
  result: ScheduleFetchResult
}

/** 대시보드 메인 클라이언트 래퍼 (필터·Tabs·URL 연동) */
export function ScheduleDashboard({ result }: ScheduleDashboardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [selectedDate, setSelectedDate] = React.useState<string | null>(null)

  // URL searchParams → 필터 상태
  const filters: ScheduleFilters = React.useMemo(
    () => ({
      search: searchParams.get("q") ?? "",
      department: searchParams.get("dept") ?? "all",
      status: (searchParams.get("status") as ScheduleFilters["status"]) ?? "all",
    }),
    [searchParams]
  )

  const activeTab = searchParams.get("view") ?? "calendar"

  const departments = React.useMemo(
    () => getUniqueDepartments(result.events),
    [result.events]
  )

  const filteredEvents = React.useMemo(
    () => filterEvents(result.events, filters),
    [result.events, filters]
  )

  /** 필터 변경 → URL 업데이트 */
  const updateFilters = (next: ScheduleFilters) => {
    const params = new URLSearchParams(searchParams.toString())
    if (next.search) params.set("q", next.search)
    else params.delete("q")
    if (next.department !== "all") params.set("dept", next.department)
    else params.delete("dept")
    if (next.status !== "all") params.set("status", next.status)
    else params.delete("status")
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  const setTab = (view: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (view === "calendar") params.delete("view")
    else params.set("view", view)
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          2025년 12월 골든래빗 일정
        </h1>
        <DataSourceBanner result={result} />
      </div>

      {/* KPI 요약 */}
      <ScheduleSummary events={result.events} />

      {/* 필터 */}
      <ScheduleFiltersBar
        filters={filters}
        departments={departments}
        onChange={updateFilters}
      />

      {/* 필터 결과 건수 */}
      {(filters.search || filters.department !== "all" || filters.status !== "all") && (
        <p className="text-sm text-muted-foreground">
          필터 결과: <strong>{filteredEvents.length}</strong>건 / 전체{" "}
          {result.events.length}건
        </p>
      )}

      {/* 뷰 전환 Tabs */}
      <Tabs value={activeTab} onValueChange={setTab}>
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="calendar" className="gap-1.5">
            <Calendar className="size-4" />
            <span className="hidden sm:inline">캘린더</span>
          </TabsTrigger>
          <TabsTrigger value="timeline" className="gap-1.5">
            <LayoutList className="size-4" />
            <span className="hidden sm:inline">타임라인</span>
          </TabsTrigger>
          <TabsTrigger value="table" className="gap-1.5">
            <Table2 className="size-4" />
            <span className="hidden sm:inline">표</span>
          </TabsTrigger>
        </TabsList>

        {/* 캘린더 + 상세 패널 (데스크톱 2열) */}
        <TabsContent value="calendar" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <ScheduleCalendarView
              events={filteredEvents}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
            <ScheduleDayDetail date={selectedDate} events={filteredEvents} />
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="mt-4">
          <ScheduleTimeline events={filteredEvents} />
        </TabsContent>

        <TabsContent value="table" className="mt-4">
          <ScheduleTable events={filteredEvents} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
