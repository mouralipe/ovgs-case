import { NextRequest, NextResponse } from "next/server"

import { handleApiError, NotFoundError } from "@/lib/api-response"
import { getDb } from "@/lib/mock-db"
import { customerInputSchema } from "@/lib/validations/customer"

type RouteParams = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const db = getDb()
    const customer = db.customers.find((c) => c.id === id)

    if (!customer) {
      throw new NotFoundError("Cliente não encontrado.")
    }

    return NextResponse.json(customer)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const db = getDb()
    const index = db.customers.findIndex((c) => c.id === id)

    if (index === -1) {
      throw new NotFoundError("Cliente não encontrado.")
    }

    const body = customerInputSchema.parse(await request.json())
    const updated = { ...db.customers[index], ...body }
    db.customers[index] = updated

    return NextResponse.json(updated)
  } catch (error) {
    return handleApiError(error)
  }
}
