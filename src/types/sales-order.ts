export const ORDER_STATUSES = [
  "CRIADA",
  "PLANEJADA",
  "AGENDADA",
  "EM_TRANSPORTE",
  "ENTREGUE",
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const SCHEDULE_WINDOWS = ["MANHA", "TARDE", "NOITE"] as const

export type ScheduleWindow = (typeof SCHEDULE_WINDOWS)[number]

export type Schedule = {
  deliveryDate: string
  window: ScheduleWindow
  confirmed: boolean
}

export type SalesOrderItem = {
  itemId: string
  quantity: number
  unitPrice: number
}

export type SalesOrder = {
  id: string
  number: string
  customerId: string
  transportTypeId: string
  items: SalesOrderItem[]
  status: OrderStatus
  schedule?: Schedule
  createdAt: string
  updatedAt: string
}
