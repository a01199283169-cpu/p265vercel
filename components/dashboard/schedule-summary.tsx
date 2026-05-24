"use client"

import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getScheduleStats } from "@/lib/schedule-utils"
import type { ScheduleEvent } from "@/lib/schedule-types"

interface ScheduleSummaryProps {
  events: ScheduleEvent[]
}

/** KPI 요약 카드 4개 */
export function ScheduleSummary({ events }: ScheduleSummaryProps) {
  const stats = getScheduleStats(events)

  const cards = [
    {
      title: "전체 일정",
      value: stats.total,
      sub: "2025년 12월",
      icon: CalendarDays,
    },
    {
      title: "완료 / 미완료",
      value: `${stats.completed} / ${stats.pending}`,
      sub: (
        <Badge variant="secondary" className="mt-1">
          완료율 {stats.completionRate}%
        </Badge>
      ),
      icon: CheckCircle2,
    },
    {
      title: "이번 주 일정",
      value: stats.thisWeek,
      sub: "월~일 기준",
      icon: Clock,
    },
    {
      title: "참여 부서",
      value: stats.departments,
      sub: "고유 부서 수",
      icon: Building2,
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <card.icon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{card.sub}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
