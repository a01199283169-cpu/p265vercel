"use client"

import { AlertCircle, RefreshCw } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { ScheduleFetchResult } from "@/lib/schedule-types"

interface DataSourceBannerProps {
  result: ScheduleFetchResult
}

/** 데이터 소스·동기화 상태·에러 배너 */
export function DataSourceBanner({ result }: DataSourceBannerProps) {
  const isFallback = result.source === "xlsx-fallback"

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <RefreshCw className="size-3.5 shrink-0" />
      <span>
        {isFallback ? "로컬 xlsx 폴백" : "Google Sheets 실시간 연동"}
        {" · "}
        마지막 동기화:{" "}
        {new Date(result.fetchedAt).toLocaleString("ko-KR", {
          timeZone: "Asia/Seoul",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </span>
      {isFallback && (
        <Badge variant="outline" className="gap-1 text-amber-700 dark:text-amber-400">
          <AlertCircle className="size-3" />
          폴백 모드
        </Badge>
      )}
      {result.error && (
        <span className="text-xs text-amber-600 dark:text-amber-400">
          ({result.error})
        </span>
      )}
    </div>
  )
}
