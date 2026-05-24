"use client"

import * as React from "react"
import { ko } from "date-fns/locale"

import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { groupEventsByDate } from "@/lib/schedule-utils"
import type { ScheduleEvent } from "@/lib/schedule-types"
import { cn } from "@/lib/utils"

interface ScheduleCalendarViewProps {
  events: ScheduleEvent[]
  selectedDate: string | null
  onSelectDate: (date: string | null) => void
}

/** 2025년 12월 캘린더 뷰 (일정 dot + 건수 표시) */
export function ScheduleCalendarView({
  events,
  selectedDate,
  onSelectDate,
}: ScheduleCalendarViewProps) {
  const eventsByDate = React.useMemo(() => groupEventsByDate(events), [events])

  const datesWithEvents = React.useMemo(() => {
    return [...eventsByDate.keys()].map((d) => {
      const [y, m, day] = d.split("-").map(Number)
      return new Date(y, m - 1, day)
    })
  }, [eventsByDate])

  const selected = selectedDate
    ? (() => {
        const [y, m, d] = selectedDate.split("-").map(Number)
        return new Date(y, m - 1, d)
      })()
    : undefined

  const defaultMonth = new Date(2025, 11, 1)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">12월 캘린더</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center pb-4">
        <Calendar
          mode="single"
          locale={ko}
          defaultMonth={defaultMonth}
          startMonth={defaultMonth}
          endMonth={defaultMonth}
          disableNavigation
          selected={selected}
          onSelect={(date) => {
            if (!date) {
              onSelectDate(null)
              return
            }
            const y = date.getFullYear()
            const m = String(date.getMonth() + 1).padStart(2, "0")
            const d = String(date.getDate()).padStart(2, "0")
            onSelectDate(`${y}-${m}-${d}`)
          }}
          modifiers={{
            hasEvent: datesWithEvents,
            holiday: (date) => {
              const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
              const dayEvents = eventsByDate.get(key)
              return dayEvents?.some((e) => e.isHoliday) ?? false
            },
          }}
          modifiersClassNames={{
            hasEvent: "font-semibold",
            holiday: "text-muted-foreground",
          }}
          components={{
            DayButton: ({ day, modifiers, ...props }) => {
              const key = `${day.date.getFullYear()}-${String(day.date.getMonth() + 1).padStart(2, "0")}-${String(day.date.getDate()).padStart(2, "0")}`
              const count = eventsByDate.get(key)?.length ?? 0
              const hasPending = eventsByDate
                .get(key)
                ?.some((e) => !e.isCompleted)

              return (
                <button
                  {...props}
                  className={cn(
                    props.className,
                    "relative flex flex-col items-center gap-0.5",
                    modifiers.selected &&
                      "ring-2 ring-primary ring-offset-2 ring-offset-background"
                  )}
                >
                  <span>{day.date.getDate()}</span>
                  {count > 0 && (
                    <span className="flex items-center gap-0.5">
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          hasPending ? "bg-primary" : "bg-muted-foreground"
                        )}
                      />
                      {count > 1 && (
                        <Badge
                          variant="secondary"
                          className="h-3.5 min-w-3.5 px-0.5 text-[9px] leading-none"
                        >
                          {count}
                        </Badge>
                      )}
                    </span>
                  )}
                </button>
              )
            },
          }}
          className="rounded-md border [--cell-size:2.75rem]"
        />
      </CardContent>
    </Card>
  )
}
