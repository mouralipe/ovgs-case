"use client"

import { Pencil, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { TransportTypeFormDialog } from "@/components/registrations/transport-type-form-dialog"
import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { useTransportTypes } from "@/hooks/use-transport-types"
import type { TransportType } from "@/types"

export default function TransportesPage() {
  const {
    data: transportTypes,
    isPending,
    isError,
    refetch,
  } = useTransportTypes()

  const columns: DataTableColumn<TransportType>[] = [
    { header: "Nome", cell: (transportType) => transportType.name },
    {
      header: "Status",
      cell: (transportType) => (
        <Badge variant={transportType.active ? "default" : "secondary"}>
          {transportType.active ? "Ativo" : "Inativo"}
        </Badge>
      ),
    },
    {
      header: "",
      className: "w-10",
      cell: (transportType) => (
        <TransportTypeFormDialog
          transportType={transportType}
          trigger={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Editar tipo de transporte"
            >
              <Pencil className="size-4" />
            </Button>
          }
        />
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <TransportTypeFormDialog
          trigger={
            <Button>
              <Plus className="size-4" />
              Novo Tipo de Transporte
            </Button>
          }
        />
      </div>

      {isPending && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isPending && !isError && transportTypes?.length === 0 && (
        <EmptyState
          title="Nenhum tipo de transporte cadastrado"
          description="Cadastre ao menos um tipo de transporte para autorizar clientes."
        />
      )}

      {!isPending &&
        !isError &&
        transportTypes &&
        transportTypes.length > 0 && (
          <DataTable
            columns={columns}
            rows={transportTypes}
            getRowKey={(t) => t.id}
          />
        )}
    </div>
  )
}
