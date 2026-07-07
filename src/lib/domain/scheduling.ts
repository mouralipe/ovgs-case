import type { OrderStatus } from "@/types"

import { DomainError } from "./errors"

export function canSchedule(status: OrderStatus): boolean {
  return status === "PLANEJADA"
}

export function canReschedule(status: OrderStatus): boolean {
  return status === "PLANEJADA" || status === "AGENDADA"
}

export function assertCanSchedule(
  status: OrderStatus,
  alreadyScheduled: boolean,
): void {
  const allowed = alreadyScheduled ? canReschedule(status) : canSchedule(status)

  if (!allowed) {
    throw new DomainError(
      "Agendamento não permitido para o status atual da Ordem de Venda.",
      "SCHEDULE_NOT_ALLOWED",
    )
  }
}
