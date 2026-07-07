"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { useCustomers } from "@/hooks/use-customers"
import { useSalesOrders } from "@/hooks/use-sales-orders"
import { useTransportTypes } from "@/hooks/use-transport-types"
import type { SalesOrder } from "@/types"

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" })

export default function OrdensPage() {
  const router = useRouter()
  const { data: orders, isPending, isError, refetch } = useSalesOrders()
  const { data: customers = [] } = useCustomers()
  const { data: transportTypes = [] } = useTransportTypes()

  const customerName = (id: string) =>
    customers.find((c) => c.id === id)?.name ?? id
  const transportTypeName = (id: string) =>
    transportTypes.find((t) => t.id === id)?.name ?? id

  const columns: DataTableColumn<SalesOrder>[] = [
    {
      header: "Número",
      cell: (order) => order.number,
      className: "font-medium",
    },
    { header: "Cliente", cell: (order) => customerName(order.customerId) },
    {
      header: "Transporte",
      cell: (order) => transportTypeName(order.transportTypeId),
    },
    {
      header: "Status",
      cell: (order) => <StatusBadge status={order.status} />,
    },
    {
      header: "Criada em",
      cell: (order) => dateFormatter.format(new Date(order.createdAt)),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">
          Ordens de Venda
        </h1>
        <Button asChild>
          <Link href="/ordens/nova">
            <Plus className="size-4" />
            Nova Ordem de Venda
          </Link>
        </Button>
      </div>

      {isPending && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isPending && !isError && orders?.length === 0 && (
        <EmptyState
          title="Nenhuma Ordem de Venda cadastrada"
          description="Crie a primeira Ordem de Venda para começar o acompanhamento."
        />
      )}

      {!isPending && !isError && orders && orders.length > 0 && (
        <DataTable
          columns={columns}
          rows={orders}
          getRowKey={(o) => o.id}
          onRowClick={(order) => router.push(`/ordens/${order.id}`)}
        />
      )}
    </div>
  )
}
