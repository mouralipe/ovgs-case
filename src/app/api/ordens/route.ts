import { NextRequest, NextResponse } from "next/server"

import { handleApiError, NotFoundError } from "@/lib/api-response"
import { validateNewSalesOrder } from "@/lib/domain"
import { createId, getDb, nowIso, recordAuditEvent } from "@/lib/mock-db"
import { newSalesOrderInputSchema } from "@/lib/validations/sales-order"
import type { OrderStatus, SalesOrder } from "@/types"
import { ORDER_STATUSES } from "@/types"

function matchesDate(order: SalesOrder, date: string): boolean {
  if (order.createdAt.slice(0, 10) === date) {
    return true
  }

  return order.schedule?.deliveryDate === date
}

export async function GET(request: NextRequest) {
  const db = getDb()
  const searchParams = request.nextUrl.searchParams

  const status = searchParams.get("status")
  const customerId = searchParams.get("clienteId")
  const transportTypeId = searchParams.get("transporteId")
  const date = searchParams.get("data")

  let orders = db.salesOrders

  if (status && ORDER_STATUSES.includes(status as OrderStatus)) {
    orders = orders.filter((order) => order.status === status)
  }

  if (customerId) {
    orders = orders.filter((order) => order.customerId === customerId)
  }

  if (transportTypeId) {
    orders = orders.filter((order) => order.transportTypeId === transportTypeId)
  }

  if (date) {
    orders = orders.filter((order) => matchesDate(order, date))
  }

  return NextResponse.json(orders)
}

export async function POST(request: NextRequest) {
  try {
    const db = getDb()
    const body = newSalesOrderInputSchema.parse(await request.json())

    const customer = db.customers.find((c) => c.id === body.customerId)

    if (!customer) {
      throw new NotFoundError("Cliente não encontrado.")
    }

    const items = body.items.map((orderItem) => {
      const item = db.items.find((i) => i.id === orderItem.itemId)

      if (!item) {
        throw new NotFoundError(`Item ${orderItem.itemId} não encontrado.`)
      }

      return {
        itemId: item.id,
        quantity: orderItem.quantity,
        unitPrice: item.unitPrice,
      }
    })

    validateNewSalesOrder(
      {
        customerId: body.customerId,
        transportTypeId: body.transportTypeId,
        items,
      },
      customer,
    )

    const timestamp = nowIso()

    const order: SalesOrder = {
      id: createId("ov"),
      number: `OV-${String(db.salesOrders.length + 1).padStart(4, "0")}`,
      customerId: body.customerId,
      transportTypeId: body.transportTypeId,
      items,
      status: "CRIADA",
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    db.salesOrders.push(order)

    recordAuditEvent({
      actionType: "ORDER_CREATED",
      entity: "SALES_ORDER",
      entityId: order.id,
      newState: order,
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
