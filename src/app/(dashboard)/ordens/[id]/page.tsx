"use client"

import { use } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { OrderStatusAction } from "@/components/orders/order-status-action"
import { OrderTimeline } from "@/components/orders/order-timeline"
import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { ErrorState } from "@/components/shared/error-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { useAuditEvents } from "@/hooks/use-audit-events"
import { useCustomers } from "@/hooks/use-customers"
import { useItems } from "@/hooks/use-items"
import { useSalesOrder } from "@/hooks/use-sales-orders"
import { useTransportTypes } from "@/hooks/use-transport-types"
import type { SalesOrderItem } from "@/types"

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export default function OrdemDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)

  const { data: order, isPending, isError, refetch } = useSalesOrder(id)
  const { data: customers = [] } = useCustomers()
  const { data: transportTypes = [] } = useTransportTypes()
  const { data: items = [] } = useItems()
  const { data: auditEvents = [] } = useAuditEvents({
    entidade: "SALES_ORDER",
    entidadeId: id,
  })

  if (isPending) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (isError || !order) {
    return <ErrorState onRetry={() => refetch()} />
  }

  const customer = customers.find((c) => c.id === order.customerId)
  const transportType = transportTypes.find(
    (t) => t.id === order.transportTypeId,
  )

  const itemName = (itemId: string) =>
    items.find((i) => i.id === itemId)?.name ?? itemId

  const columns: DataTableColumn<SalesOrderItem>[] = [
    { header: "Item", cell: (row) => itemName(row.itemId) },
    { header: "Quantidade", cell: (row) => row.quantity },
    {
      header: "Preço unitário",
      cell: (row) => currencyFormatter.format(row.unitPrice),
    },
    {
      header: "Subtotal",
      cell: (row) => currencyFormatter.format(row.unitPrice * row.quantity),
    },
  ]

  const total = order.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" className="w-fit" asChild>
          <Link href="/ordens">
            <ArrowLeft className="size-4" />
            Voltar
          </Link>
        </Button>
        <OrderStatusAction orderId={order.id} status={order.status} />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {order.number}
          </h1>
          <p className="text-muted-foreground text-sm">
            {customer?.name ?? order.customerId} ·{" "}
            {transportType?.name ?? order.transportTypeId}
          </p>
        </div>
        <StatusBadge status={order.status} className="h-6 px-3 text-sm" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Itens</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <DataTable
            columns={columns}
            rows={order.items}
            getRowKey={(row) => row.itemId}
          />
          <p className="text-right text-sm font-medium">
            Total: {currencyFormatter.format(total)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Histórico</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderTimeline events={auditEvents} />
        </CardContent>
      </Card>
    </div>
  )
}
