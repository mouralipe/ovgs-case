import { NextRequest, NextResponse } from "next/server"

import { handleApiError } from "@/lib/api-response"
import { createId, getDb } from "@/lib/mock-db"
import { itemInputSchema } from "@/lib/validations/item"

export async function GET() {
  const db = getDb()

  return NextResponse.json(db.items)
}

export async function POST(request: NextRequest) {
  try {
    const db = getDb()
    const body = itemInputSchema.parse(await request.json())

    const item = {
      id: createId("item"),
      ...body,
    }

    db.items.push(item)

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
