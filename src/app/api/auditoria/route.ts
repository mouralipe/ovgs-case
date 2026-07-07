import { NextRequest, NextResponse } from "next/server"

import { getDb } from "@/lib/mock-db"

export async function GET(request: NextRequest) {
  const db = getDb()
  const entity = request.nextUrl.searchParams.get("entidade")

  const events = entity
    ? db.auditEvents.filter((event) => event.entity === entity)
    : db.auditEvents

  const sorted = [...events].sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp),
  )

  return NextResponse.json(sorted)
}
