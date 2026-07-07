import { NextRequest, NextResponse } from "next/server"

import { handleApiError } from "@/lib/api-response"
import { createId, getDb } from "@/lib/mock-db"
import { transportTypeInputSchema } from "@/lib/validations/transport-type"

export async function GET() {
  const db = getDb()

  return NextResponse.json(db.transportTypes)
}

export async function POST(request: NextRequest) {
  try {
    const db = getDb()
    const body = transportTypeInputSchema.parse(await request.json())

    const transportType = {
      id: createId("transp"),
      ...body,
    }

    db.transportTypes.push(transportType)

    return NextResponse.json(transportType, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
