"use client"

import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, CheckCircle2, Circle } from "lucide-react"
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  formatDateLabel,
  getDepartmentColor,
} from "@/lib/schedule-utils"
import type { ScheduleEvent } from "@/lib/schedule-types"
import { cn } from "@/lib/utils"

interface ScheduleTableProps {
  events: ScheduleEvent[]
}

/** 정렬 가능한 DataTable */
export function ScheduleTable({ events }: ScheduleTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "date", desc: false },
  ])

  const columns = React.useMemo<ColumnDef<ScheduleEvent>[]>(
    () => [
      {
        accessorKey: "date",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            날짜
            <ArrowUpDown className="ml-1 size-3.5" />
          </Button>
        ),
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-sm">
            {formatDateLabel(row.original.date, row.original.dayOfWeek)}
          </span>
        ),
      },
      {
        accessorKey: "time",
        header: "시간",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-sm">{row.original.time}</span>
        ),
      },
      {
        accessorKey: "title",
        header: "주요 일정",
        cell: ({ row }) => (
          <span
            className={cn(
              "text-sm font-medium",
              row.original.isCompleted && "text-muted-foreground line-through"
            )}
          >
            {row.original.title}
          </span>
        ),
      },
      {
        accessorKey: "department",
        header: "담당 부서",
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className={cn("text-xs", getDepartmentColor(row.original.department))}
          >
            {row.original.department}
          </Badge>
        ),
      },
      {
        accessorKey: "isCompleted",
        header: "상태",
        cell: ({ row }) =>
          row.original.isCompleted ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <CheckCircle2 className="size-3.5" />
              완료
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-primary">
              <Circle className="size-3.5" />
              미완료
            </span>
          ),
      },
      {
        accessorKey: "note",
        header: "비고",
        cell: ({ row }) => (
          <span className="max-w-[200px] truncate text-xs text-muted-foreground">
            {row.original.note || "-"}
          </span>
        ),
      },
    ],
    []
  )

  const table = useReactTable({
    data: events,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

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
        <CardTitle className="text-base">일정 표</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
