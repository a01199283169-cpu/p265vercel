"use client"

import { CheckCircle2, Circle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  formatDateLabel,
  getDepartmentColor,
  groupEventsByDate,
} from "@/lib/schedule-utils"
import type { ScheduleEvent } from "@/lib/schedule-types"
import { cn } from "@/lib/utils"

interface ScheduleTimelineProps {
  events: ScheduleEvent[]
}

/** 날짜별 세로 타임라인 뷰 */
export function ScheduleTimeline({ events }: ScheduleTimelineProps) {
  const grouped = groupEventsByDate(events)
  const sortedDates = [...grouped.keys()].sort()
  const today = new Date().toISOString().slice(0, 10)

  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          해당 조건의 일정이 없습니다.
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">타임라인</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[520px] pr-4">
          <div className="space-y-6">
            {sortedDates.map((date) => {
              const dayEvents = grouped.get(date) ?? []
              const isToday = date === today
              const isHoliday = dayEvents.some((e) => e.isHoliday)

              return (
                <div key={date}>
                  {/* 날짜 헤더 */}
                  <div className="mb-3 flex items-center gap-2">
                    <div
                      className={cn(
                        "text-sm font-semibold",
                        isToday && "text-primary",
                        isHoliday && "text-muted-foreground"
                      )}
                    >
                      {formatDateLabel(date, dayEvents[0]?.dayOfWeek)}
                      {isToday && (
                        <Badge variant="default" className="ml-2 text-xs">
                          오늘
                        </Badge>
                      )}
                    </div>
                    <Separator className="flex-1" />
                    <span className="text-xs text-muted-foreground">
                      {dayEvents.length}건
                    </span>
                  </div>

                  {/* 일정 목록 */}
                  <div className="relative ml-3 space-y-3 border-l-2 border-border pl-5">
                    {dayEvents.map((event) => (
                      <div key={event.id} className="relative">
                        {/* 타임라인 dot */}
                        <span
                          className={cn(
                            "absolute -left-[1.4rem] top-1.5 size-2.5 rounded-full border-2 border-background",
                            event.isCompleted
                              ? "bg-muted-foreground"
                              : "bg-primary"
                          )}
                        />
                        <div
                          className={cn(
                            "rounded-lg border p-3",
                            event.isHoliday && "bg-muted/40",
                            !event.isCompleted &&
                              !event.isHoliday &&
                              "border-primary/20 bg-primary/5"
                          )}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-medium text-muted-foreground">
                              {event.time}
                            </span>
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-xs",
                                getDepartmentColor(event.department)
                              )}
                            >
                              {event.department}
                            </Badge>
                            {event.isCompleted ? (
                              <CheckCircle2 className="size-3.5 text-muted-foreground" />
                            ) : (
                              <Circle className="size-3.5 text-primary" />
                            )}
                          </div>
                          <p
                            className={cn(
                              "mt-1 text-sm font-medium",
                              event.isCompleted &&
                                "text-muted-foreground line-through"
                            )}
                          >
                            {event.title}
                          </p>
                          {event.note && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              {event.note}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
