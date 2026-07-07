"use client"

import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ItemFormDialog } from "@/components/registrations/item-form-dialog"
import { DataTable, type DataTableColumn } from "@/components/shared/data-table"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { useItems } from "@/hooks/use-items"
import type { Item } from "@/types"

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export default function ItensPage() {
  const { data: items, isPending, isError, refetch } = useItems()

  const columns: DataTableColumn<Item>[] = [
    { header: "SKU", cell: (item) => item.sku },
    { header: "Nome", cell: (item) => item.name },
    {
      header: "Preço unitário",
      cell: (item) => currencyFormatter.format(item.unitPrice),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <ItemFormDialog
          trigger={
            <Button>
              <Plus className="size-4" />
              Novo Item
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

      {!isPending && !isError && items?.length === 0 && (
        <EmptyState
          title="Nenhum item cadastrado"
          description="Cadastre itens para associá-los às Ordens de Venda."
        />
      )}

      {!isPending && !isError && items && items.length > 0 && (
        <DataTable columns={columns} rows={items} getRowKey={(i) => i.id} />
      )}
    </div>
  )
}
