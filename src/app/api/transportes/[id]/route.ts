import { NextRequest, NextResponse } from "next/server"

import { handleApiError, NotFoundError } from "@/lib/api-response"
import { getDb } from "@/lib/mock-db"
import { transportTypeInputSchema } from "@/lib/validations/transport-type"

type RouteParams = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const db = getDb()
    const transportType = db.transportTypes.find((t) => t.id === id)

    if (!transportType) {
      throw new NotFoundError("Tipo de transporte não encontrado.")
    }

    return NextResponse.json(transportType)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const db = getDb()
    const index = db.transportTypes.findIndex((t) => t.id === id)

    if (index === -1) {
      throw new NotFoundError("Tipo de transporte não encontrado.")
    }

    const body = transportTypeInputSchema.parse(await request.json())
    const updated = { ...db.transportTypes[index], ...body }
    db.transportTypes[index] = updated

    return NextResponse.json(updated)
  } catch (error) {
    return handleApiError(error)
  }
}
