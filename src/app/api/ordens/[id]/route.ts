import { NextRequest, NextResponse } from "next/server"

import { handleApiError, NotFoundError } from "@/lib/api-response"
import { getDb } from "@/lib/mock-db"

type RouteParams = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const db = getDb()
    const order = db.salesOrders.find((o) => o.id === id)

    if (!order) {
      throw new NotFoundError("Ordem de Venda não encontrada.")
    }

    return NextResponse.json(order)
  } catch (error) {
    return handleApiError(error)
  }
}
