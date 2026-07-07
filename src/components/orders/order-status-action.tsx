"use client"

import Link from "next/link"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { useUpdateOrderStatus } from "@/hooks/use-sales-orders"
import { ApiError } from "@/lib/api-client"
import { nextStatus } from "@/lib/domain"
import type { OrderStatus } from "@/types"

const statusLabels: Record<OrderStatus, string> = {
  CRIADA: "Criada",
  PLANEJADA: "Planejada",
  AGENDADA: "Agendada",
  EM_TRANSPORTE: "Em Transporte",
  ENTREGUE: "Entregue",
}

export function OrderStatusAction({
  orderId,
  status,
}: {
  orderId: string
  status: OrderStatus
}) {
  const updateOrderStatus = useUpdateOrderStatus()
  const upcoming = nextStatus(status)

  if (!upcoming) {
    return null
  }

  if (upcoming === "AGENDADA") {
    return (
      <Button variant="outline" asChild>
        <Link href="/agendamentos">Agendar entrega</Link>
      </Button>
    )
  }

  async function handleClick() {
    try {
      await updateOrderStatus.mutateAsync({ id: orderId, status: upcoming! })
      toast.success(`Status atualizado para ${statusLabels[upcoming!]}.`)
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Não foi possível atualizar o status.",
      )
    }
  }

  return (
    <Button onClick={handleClick} disabled={updateOrderStatus.isPending}>
      Avançar para {statusLabels[upcoming]}
    </Button>
  )
}
