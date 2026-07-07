import { NextRequest, NextResponse } from "next/server"

import { getDb } from "@/lib/mock-db"

export async function GET(request: NextRequest) {
  const db = getDb()
  const entity = request.nextUrl.searchParams.get("entidade")
  const entityId = request.nextUrl.searchParams.get("entidadeId")

  let events = db.auditEvents

  if (entity) {
    events = events.filter((event) => event.entity === entity)
  }

  if (entityId) {
    events = events.filter((event) => event.entityId === entityId)
  }

  const sorted = [...events].sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp),
  )

  return NextResponse.json(sorted)
}
