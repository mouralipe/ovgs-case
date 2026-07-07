import { NextRequest, NextResponse } from "next/server"

import { handleApiError, NotFoundError } from "@/lib/api-response"
import { canTransition, DomainError } from "@/lib/domain"
import { getDb, nowIso, recordAuditEvent } from "@/lib/mock-db"
import { updateOrderStatusInputSchema } from "@/lib/validations/sales-order"

type RouteParams = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const db = getDb()
    const index = db.salesOrders.findIndex((o) => o.id === id)

    if (index === -1) {
      throw new NotFoundError("Ordem de Venda não encontrada.")
    }

    const { status: newStatus } = updateOrderStatusInputSchema.parse(
      await request.json(),
    )

    const order = db.salesOrders[index]

    if (!canTransition(order.status, newStatus)) {
      throw new DomainError(
        `Não é possível mudar o status de ${order.status} para ${newStatus}.`,
        "INVALID_STATUS_TRANSITION",
      )
    }

    if (newStatus === "AGENDADA") {
      throw new DomainError(
        "O status Agendada só pode ser atingido confirmando um agendamento na Central de Agendamento.",
        "SCHEDULE_REQUIRED_FOR_AGENDADA",
      )
    }

    const previousState = { ...order }
    const updated = { ...order, status: newStatus, updatedAt: nowIso() }
    db.salesOrders[index] = updated

    recordAuditEvent({
      actionType: "STATUS_CHANGED",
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
