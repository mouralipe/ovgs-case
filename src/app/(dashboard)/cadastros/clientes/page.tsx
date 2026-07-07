"use client"

import { Pencil, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { CustomerFormDialog } from "@/components/registrations/customer-form-dialog"
import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { useCustomers } from "@/hooks/use-customers"
import { useTransportTypes } from "@/hooks/use-transport-types"
import type { Customer } from "@/types"

export default function ClientesPage() {
  const { data: customers, isPending, isError, refetch } = useCustomers()
  const { data: transportTypes = [] } = useTransportTypes()

  const transportTypeName = (id: string) =>
    transportTypes.find((t) => t.id === id)?.name ?? id

  const columns: DataTableColumn<Customer>[] = [
    { header: "Nome", cell: (customer) => customer.name },
    { header: "CNPJ/CPF", cell: (customer) => customer.document },
    { header: "E-mail", cell: (customer) => customer.email },
    {
      header: "Transportes autorizados",
      cell: (customer) => (
        <div className="flex flex-wrap gap-1">
          {customer.authorizedTransportTypeIds.map((id) => (
            <Badge key={id} variant="secondary">
              {transportTypeName(id)}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      header: "",
      className: "w-10",
      cell: (customer) => (
        <CustomerFormDialog
          customer={customer}
          trigger={
            <Button variant="ghost" size="icon" aria-label="Editar cliente">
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
        <CustomerFormDialog
          trigger={
            <Button>
              <Plus className="size-4" />
              Novo Cliente
            </Button>
          }
        />
      </div>

      {isPending && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {isError && <ErrorState onRetry={() => refetch()} />}

      {!isPending && !isError && customers?.length === 0 && (
        <EmptyState
          title="Nenhum cliente cadastrado"
          description="Crie o primeiro cliente para liberar a criação de Ordens de Venda."
        />
      )}

      {!isPending && !isError && customers && customers.length > 0 && (
        <DataTable columns={columns} rows={customers} getRowKey={(c) => c.id} />
      )}
    </div>
  )
}
