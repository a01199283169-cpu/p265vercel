import fs from "fs"
import path from "path"

import { parseGvizEvents, parseGvizResponse, parseXlsxBuffer } from "./schedule-parser"
import type { ScheduleFetchResult } from "./schedule-types"

const SHEET_ID =
  process.env.GOOGLE_SHEET_ID ?? "1P--wtuvsTjwTc4ry_fk7GSQmgqqXL9QSUF0ZHNBtw24"
const SHEET_NAME = process.env.GOOGLE_SHEET_NAME ?? "시트1"
const REVALIDATE_SECONDS = 300

/** Google Sheets gviz API URL 생성 */
function buildGvizUrl(): string {
  const encodedSheet = encodeURIComponent(SHEET_NAME)
  return `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodedSheet}`
}

/** 로컬 xlsx 폴백 파일 경로 */
function getXlsxFallbackPath(): string {
  return path.join(process.cwd(), "data", "2025년 12월 골든래빗 일정.xlsx")
}

/** Google Sheets에서 일정 fetch (5분 revalidate) */
async function fetchFromGoogleSheets(): Promise<ScheduleFetchResult> {
  const url = buildGvizUrl()
  const response = await fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS },
  } as RequestInit)

  if (!response.ok) {
    throw new Error(`Google Sheets API 오류: ${response.status}`)
  }

  const text = await response.text()
  const gviz = parseGvizResponse(text)
  const events = parseGvizEvents(gviz)

  if (events.length === 0) {
    throw new Error("Google Sheets에서 일정 데이터를 찾을 수 없습니다.")
  }

  return {
    events,
    source: "google-sheets",
    fetchedAt: new Date().toISOString(),
  }
}

/** 로컬 xlsx에서 일정 fetch (API 실패 시 폴백) */
function fetchFromXlsxFallback(errorMessage?: string): ScheduleFetchResult {
  const filePath = getXlsxFallbackPath()

  if (!fs.existsSync(filePath)) {
    throw new Error(
      errorMessage ??
        "Google Sheets 연동 실패 및 로컬 xlsx 파일을 찾을 수 없습니다."
    )
  }

  const buffer = fs.readFileSync(filePath)
  const events = parseXlsxBuffer(buffer)

  return {
    events,
    source: "xlsx-fallback",
    fetchedAt: new Date().toISOString(),
    error: errorMessage,
  }
}

/** 일정 데이터 fetch (Sheets 우선, 실패 시 xlsx 폴백) */
export async function fetchScheduleEvents(): Promise<ScheduleFetchResult> {
  try {
    return await fetchFromGoogleSheets()
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다."
    return fetchFromXlsxFallback(message)
  }
}
