import { NextRequest, NextResponse } from "next/server"

import { handleApiError } from "@/lib/api-response"
import { createId, getDb } from "@/lib/mock-db"
import { customerInputSchema } from "@/lib/validations/customer"

export async function GET() {
  const db = getDb()

  return NextResponse.json(db.customers)
}

export async function POST(request: NextRequest) {
  try {
    const db = getDb()
    const body = customerInputSchema.parse(await request.json())

    const customer = {
      id: createId("cli"),
      ...body,
    }

    db.customers.push(customer)

    return NextResponse.json(customer, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
