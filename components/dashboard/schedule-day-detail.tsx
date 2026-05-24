"use client"

import { CheckCircle2, Circle, Clock } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  formatDateLabel,
  getDepartmentColor,
} from "@/lib/schedule-utils"
import type { ScheduleEvent } from "@/lib/schedule-types"
import { cn } from "@/lib/utils"

interface ScheduleDayDetailProps {
  date: string | null
  events: ScheduleEvent[]
  className?: string
}

/** 선택 날짜의 일정 상세 패널 */
export function ScheduleDayDetail({
  date,
  events,
  className,
}: ScheduleDayDetailProps) {
  if (!date) {
    return (
      <div
        className={cn(
          "flex h-full min-h-[280px] items-center justify-center rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground",
          className
        )}
      >
        캘린더에서 날짜를 선택하면
        <br />
        해당 일정을 확인할 수 있습니다.
      </div>
    )
  }

  const dayEvents = events.filter((e) => e.date === date)
  const dayOfWeek = dayEvents[0]?.dayOfWeek

  if (dayEvents.length === 0) {
    return (
      <div
        className={cn(
          "flex h-full min-h-[280px] flex-col items-center justify-center rounded-lg border p-6 text-center text-sm text-muted-foreground",
          className
        )}
      >
        <p className="font-medium text-foreground">
          {formatDateLabel(date, dayOfWeek)}
        </p>
        <p className="mt-2">등록된 일정이 없습니다.</p>
      </div>
    )
  }

  return (
    <div className={cn("rounded-lg border", className)}>
      <div className="border-b px-4 py-3">
        <h3 className="font-semibold">{formatDateLabel(date, dayOfWeek)}</h3>
        <p className="text-xs text-muted-foreground">{dayEvents.length}건</p>
      </div>
      <ScrollArea className="h-[320px]">
        <div className="space-y-0 p-2">
          {dayEvents.map((event, idx) => (
            <div key={event.id}>
              <div
                className={cn(
                  "rounded-md p-3 transition-colors hover:bg-muted/50",
                  event.isHoliday && "bg-muted/30"
                )}
              >
                <div className="flex items-start gap-2">
                  {event.isCompleted ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <Circle className="mt-0.5 size-4 shrink-0 text-primary" />
                  )}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {event.time}
                      </span>
                      <Badge
                        variant="outline"
                        className={cn("text-xs", getDepartmentColor(event.department))}
                      >
                        {event.department}
                      </Badge>
                    </div>
                    <p
                      className={cn(
                        "text-sm font-medium leading-snug",
                        event.isCompleted && "text-muted-foreground line-through"
                      )}
                    >
                      {event.title}
                    </p>
                    {event.note && (
                      <p className="text-xs text-muted-foreground">{event.note}</p>
                    )}
                  </div>
                </div>
              </div>
              {idx < dayEvents.length - 1 && <Separator className="mx-3" />}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
