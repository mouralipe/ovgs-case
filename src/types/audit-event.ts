export const AUDIT_ACTION_TYPES = [
  "ORDER_CREATED",
  "STATUS_CHANGED",
  "SCHEDULE_CHANGED",
  "TRANSPORT_CHANGED",
] as const

export type AuditActionType = (typeof AUDIT_ACTION_TYPES)[number]

export const AUDIT_ENTITIES = ["SALES_ORDER"] as const

export type AuditEntity = (typeof AUDIT_ENTITIES)[number]

export type AuditEvent = {
  id: string
  timestamp: string
  actionType: AuditActionType
  entity: AuditEntity
  entityId: string
  previousState?: unknown
  newState?: unknown
}
