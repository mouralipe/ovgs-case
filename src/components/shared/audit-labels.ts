import type { AuditActionType, AuditEntity } from "@/types"

export const auditActionLabels: Record<AuditActionType, string> = {
  ORDER_CREATED: "Ordem de Venda criada",
  STATUS_CHANGED: "Status alterado",
  SCHEDULE_CHANGED: "Agendamento alterado",
  TRANSPORT_CHANGED: "Transporte alterado",
}

export const auditEntityLabels: Record<AuditEntity, string> = {
  SALES_ORDER: "Ordem de Venda",
}
