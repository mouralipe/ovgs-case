import { NextRequest, NextResponse } from "next/server"

import { handleApiError, NotFoundError } from "@/lib/api-response"
import { assertCanSchedule } from "@/lib/domain"
import { getDb, nowIso, recordAuditEvent } from "@/lib/mock-db"
import { scheduleInputSchema } from "@/lib/validations/schedule"
import type { Schedule } from "@/types"

type RouteParams = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const db = getDb()
    const index = db.salesOrders.findIndex((o) => o.id === id)

    if (index === -1) {
      throw new NotFoundError("Ordem de Venda não encontrada.")
    }

    const order = db.salesOrders[index]
    const body = scheduleInputSchema.parse(await request.json())
    const alreadyScheduled = order.schedule !== undefined

    assertCanSchedule(order.status, alreadyScheduled)

    const schedule: Schedule = {
      deliveryDate: body.deliveryDate,
      window: body.window,
      confirmed: true,
    }

    const previousState = { ...order }
    const updated = {
      ...order,
      schedule,
      status: alreadyScheduled ? order.status : ("AGENDADA" as const),
      updatedAt: nowIso(),
    }
    db.salesOrders[index] = updated

    recordAuditEvent({
      actionType: "SCHEDULE_CHANGED",
      entity: "SALES_ORDER",
      entityId: order.id,
      previousState,
      newState: updated,
    })

    return NextResponse.json(updated)
  } catch (error) {
    return handleApiError(error)
  }
}
