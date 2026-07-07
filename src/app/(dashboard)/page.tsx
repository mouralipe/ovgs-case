"use client"

import { Suspense, useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { useCustomers } from "@/hooks/use-customers"
import { useSalesOrders } from "@/hooks/use-sales-orders"
import { useTransportTypes } from "@/hooks/use-transport-types"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { resetFilters, setFilters } from "@/store/filters-slice"
import { ORDER_STATUSES, type OrderStatus, type SalesOrder } from "@/types"

const dateFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" })

const statusLabels: Record<OrderStatus, string> = {
  CRIADA: "Criada",
  PLANEJADA: "Planejada",
  AGENDADA: "Agendada",
  EM_TRANSPORTE: "Em Transporte",
  ENTREGUE: "Entregue",
}

export default function MonitoramentoPage() {
  return (
    <Suspense fallback={<MonitoramentoSkeleton />}>
      <MonitoramentoContent />
    </Suspense>
  )
}

function MonitoramentoSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Monitoramento</h1>
        <p className="text-muted-foreground text-sm">
          Visão geral das Ordens de Venda.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ORDER_STATUSES.map((status) => (
          <Skeleton key={status} className="h-24 w-full" />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  )
}

function MonitoramentoContent() {
  const dispatch = useAppDispatch()
  const filters = useAppSelector((state) => state.filters)
  const router = useRouter()
  const searchParams = useSearchParams()
  const skipUrlSync = useRef(true)

  const { data: customers = [] } = useCustomers()
  const { data: transportTypes = [] } = useTransportTypes()
  const { data: allOrders = [] } = useSalesOrders()
  const { data: orders, isPending, isError, refetch } = useSalesOrders(filters)

  useEffect(() => {
    dispatch(
      setFilters({
        status: (searchParams.get("status") as OrderStatus) || undefined,
        clienteId: searchParams.get("clienteId") || undefined,
        transporteId: searchParams.get("transporteId") || undefined,
        data: searchParams.get("data") || undefined,
      }),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (skipUrlSync.current) {
      skipUrlSync.current = false
      return
    }

    const params = new URLSearchParams()
    if (filters.status) params.set("status", filters.status)
    if (filters.clienteId) params.set("clienteId", filters.clienteId)
    if (filters.transporteId) params.set("transporteId", filters.transporteId)
    if (filters.data) params.set("data", filters.data)

    const query = params.toString()
    router.replace(query ? `/?${query}` : "/", { scroll: false })
  }, [filters, router])

  const customerName = (id: string) =>
    customers.find((c) => c.id === id)?.name ?? id
  const transportTypeName = (id: string) =>
    transportTypes.find((t) => t.id === id)?.name ?? id

  const statusCounts = ORDER_STATUSES.map((status) => ({
    status,
    count: allOrders.filter((order) => order.status === status).length,
  }))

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

  const hasActiveFilters = Boolean(
    filters.status || filters.clienteId || filters.transporteId || filters.data,
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Monitoramento</h1>
        <p className="text-muted-foreground text-sm">
          Visão geral das Ordens de Venda.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statusCounts.map(({ status, count }) => (
          <Card
            key={status}
            className="cursor-pointer gap-2 py-4"
            onClick={() =>
              dispatch(
                setFilters({
                  status: filters.status === status ? undefined : status,
                }),
              )
            }
          >
            <CardHeader className="px-4">
              <CardTitle className="text-muted-foreground text-xs font-medium">
                {statusLabels[status]}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4">
              <p className="text-2xl font-semibold">{count}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Status</span>
          <Select
            value={filters.status ?? "all"}
            onValueChange={(value) =>
              dispatch(
                setFilters({
                  status: value === "all" ? undefined : (value as OrderStatus),
                }),
              )
            }
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {ORDER_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {statusLabels[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Cliente</span>
          <Select
            value={filters.clienteId ?? "all"}
            onValueChange={(value) =>
              dispatch(
                setFilters({ clienteId: value === "all" ? undefined : value }),
              )
            }
          >
            <SelectTrigger className="w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {customers.map((customer) => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Transporte</span>
          <Select
            value={filters.transporteId ?? "all"}
            onValueChange={(value) =>
              dispatch(
                setFilters({
                  transporteId: value === "all" ? undefined : value,
                }),
              )
            }
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {transportTypes.map((transportType) => (
                <SelectItem key={transportType.id} value={transportType.id}>
                  {transportType.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Data</span>
          <Input
            type="date"
            className="w-40"
            value={filters.data ?? ""}
            onChange={(event) =>
              dispatch(setFilters({ data: event.target.value || undefined }))
            }
          />
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" onClick={() => dispatch(resetFilters())}>
            Limpar filtros
          </Button>
        )}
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
          title="Nenhuma Ordem de Venda encontrada"
          description="Ajuste os filtros ou crie uma nova Ordem de Venda."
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
