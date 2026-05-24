"use client"

import { Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ScheduleFilters } from "@/lib/schedule-types"

interface ScheduleFiltersBarProps {
  filters: ScheduleFilters
  departments: string[]
  onChange: (filters: ScheduleFilters) => void
}

/** 검색·부서·상태 필터 바 */
export function ScheduleFiltersBar({
  filters,
  departments,
  onChange,
}: ScheduleFiltersBarProps) {
  const hasActiveFilters =
    filters.search !== "" ||
    filters.department !== "all" ||
    filters.status !== "all"

  const resetFilters = () => {
    onChange({ search: "", department: "all", status: "all" })
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      {/* 키워드 검색 */}
      <div className="relative min-w-[200px] flex-1">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="일정·부서·비고 검색..."
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          className="pl-9"
        />
      </div>

      {/* 부서 필터 */}
      <Select
        value={filters.department}
        onValueChange={(department) => onChange({ ...filters, department })}
      >
        <SelectTrigger className="w-full sm:w-[180px]">
          <SelectValue placeholder="부서 선택" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">전체 부서</SelectItem>
          {departments.map((dept) => (
            <SelectItem key={dept} value={dept}>
              {dept}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* 완료 상태 필터 */}
      <Select
        value={filters.status}
        onValueChange={(status) =>
          onChange({
            ...filters,
            status: status as ScheduleFilters["status"],
          })
        }
      >
        <SelectTrigger className="w-full sm:w-[140px]">
          <SelectValue placeholder="상태" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">전체 상태</SelectItem>
          <SelectItem value="completed">완료</SelectItem>
          <SelectItem value="pending">미완료</SelectItem>
        </SelectContent>
      </Select>

      {/* 필터 초기화 */}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={resetFilters} className="gap-1">
          <X className="size-3.5" />
          초기화
        </Button>
      )}
    </div>
  )
}
