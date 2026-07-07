import type { OrderStatus } from "@/types"

const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus | null> = {
  CRIADA: "PLANEJADA",
  PLANEJADA: "AGENDADA",
  AGENDADA: "EM_TRANSPORTE",
  EM_TRANSPORTE: "ENTREGUE",
  ENTREGUE: null,
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_STATUS_TRANSITIONS[from] === to
}

export function nextStatus(from: OrderStatus): OrderStatus | null {
  return ORDER_STATUS_TRANSITIONS[from]
}
