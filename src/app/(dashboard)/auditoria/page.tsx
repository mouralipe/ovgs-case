"use client"

import { useState } from "react"
import Link from "next/link"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  auditActionLabels,
  auditEntityLabels,
} from "@/components/shared/audit-labels"
import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { useAuditEvents } from "@/hooks/use-audit-events"
import { useSalesOrders } from "@/hooks/use-sales-orders"
import { AUDIT_ENTITIES, type AuditEntity, type AuditEvent } from "@/types"

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "medium",
})

export default function AuditoriaPage() {
  const [entity, setEntity] = useState<AuditEntity | "all">("all")

  const {
    data: events,
    isPending,
    isError,
    refetch,
  } = useAuditEvents(entity === "all" ? {} : { entidade: entity })
  const { data: orders = [] } = useSalesOrders()

  const orderReference = (event: AuditEvent) => {
    if (event.entity !== "SALES_ORDER") {
      return event.entityId
    }

    const order = orders.find((o) => o.id === event.entityId)

    return order ? (
      <Link
        href={`/ordens/${order.id}`}
        className="font-medium hover:underline"
      >
        {order.number}
      </Link>
    ) : (
      event.entityId
    )
  }

  const columns: DataTableColumn<AuditEvent>[] = [
    {
      header: "Data/Hora",
      cell: (event) => dateTimeFormatter.format(new Date(event.timestamp)),
    },
    { header: "Ação", cell: (event) => auditActionLabels[event.actionType] },
    { header: "Entidade", cell: (event) => auditEntityLabels[event.entity] },
    { header: "Referência", cell: (event) => orderReference(event) },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Auditoria</h1>
        <p className="text-muted-foreground text-sm">
          Histórico global de eventos relevantes do sistema.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Entidade</span>
        <Select
          value={entity}
          onValueChange={(value) => setEntity(value as AuditEntity | "all")}
        >
          <SelectTrigger className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {AUDIT_ENTITIES.map((auditEntity) => (
              <SelectItem key={auditEntity} value={auditEntity}>
                {auditEntityLabels[auditEntity]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isPending && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isPending && !isError && events?.length === 0 && (
        <EmptyState
          title="Nenhum evento de auditoria encontrado"
          description="Eventos aparecem aqui conforme as Ordens de Venda são criadas e alteradas."
        />
      )}

      {!isPending && !isError && events && events.length > 0 && (
        <DataTable columns={columns} rows={events} getRowKey={(e) => e.id} />
      )}
    </div>
  )
}
