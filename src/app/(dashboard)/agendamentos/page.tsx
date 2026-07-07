"use client"

import { CalendarPlus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ScheduleDialog } from "@/components/scheduling/schedule-dialog"
import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { useCustomers } from "@/hooks/use-customers"
import { useSalesOrders } from "@/hooks/use-sales-orders"
import { useTransportTypes } from "@/hooks/use-transport-types"
import type { SalesOrder, ScheduleWindow } from "@/types"

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" })

const windowLabels: Record<ScheduleWindow, string> = {
  MANHA: "Manhã",
  TARDE: "Tarde",
  NOITE: "Noite",
}

export default function AgendamentosPage() {
  const { data: orders, isPending, isError, refetch } = useSalesOrders()
  const { data: customers = [] } = useCustomers()
  const { data: transportTypes = [] } = useTransportTypes()

  const customerName = (id: string) =>
    customers.find((c) => c.id === id)?.name ?? id
  const transportTypeName = (id: string) =>
    transportTypes.find((t) => t.id === id)?.name ?? id

  const schedulableOrders = (orders ?? []).filter(
    (order) => order.status === "PLANEJADA" || order.status === "AGENDADA",
  )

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
      header: "Entrega agendada",
      cell: (order) =>
        order.schedule
          ? `${dateFormatter.format(new Date(order.schedule.deliveryDate))} · ${windowLabels[order.schedule.window]}`
          : "—",
    },
    {
      header: "",
      className: "w-40",
      cell: (order) => (
        <ScheduleDialog
          order={order}
          trigger={
            <Button variant="outline" size="sm">
              <CalendarPlus className="size-4" />
              {order.schedule ? "Reagendar" : "Agendar"}
            </Button>
          }
        />
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Central de Agendamento
        </h1>
        <p className="text-muted-foreground text-sm">
          Ordens de Venda planejadas ou agendadas, aguardando definição ou
          confirmação de entrega.
        </p>
      </div>

      {isPending && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isPending && !isError && schedulableOrders.length === 0 && (
        <EmptyState
          title="Nenhuma Ordem de Venda para agendar"
          description="Ordens em Planejada ou Agendada aparecerão aqui."
        />
      )}

      {!isPending && !isError && schedulableOrders.length > 0 && (
        <DataTable
          columns={columns}
          rows={schedulableOrders}
          getRowKey={(o) => o.id}
        />
      )}
    </div>
  )
}
