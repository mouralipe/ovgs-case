import type {
  AuditActionType,
  AuditEntity,
  AuditEvent,
  Customer,
  Item,
  OrderStatus,
  SalesOrder,
  Schedule,
  TransportType,
} from "@/types"

type Db = {
  customers: Customer[]
  transportTypes: TransportType[]
  items: Item[]
  salesOrders: SalesOrder[]
  auditEvents: AuditEvent[]
}

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`
}

function nowIso(): string {
  return new Date().toISOString()
}

function seedTransportTypes(): TransportType[] {
  return [
    { id: "transp-caminhao", name: "Caminhão", active: true },
    { id: "transp-carreta", name: "Carreta", active: true },
    { id: "transp-bitruck", name: "Bi-truck", active: true },
    { id: "transp-van", name: "Van", active: true },
  ]
}

function seedCustomers(): Customer[] {
  return [
    {
      id: "cli-1",
      name: "Comercial Horizonte Ltda",
      document: "12.345.678/0001-90",
      email: "contato@horizonte.com.br",
      authorizedTransportTypeIds: ["transp-caminhao", "transp-carreta"],
    },
    {
      id: "cli-2",
      name: "Distribuidora Vale Verde",
      document: "23.456.789/0001-01",
      email: "compras@valeverde.com.br",
      authorizedTransportTypeIds: ["transp-caminhao", "transp-van"],
    },
    {
      id: "cli-3",
      name: "Mercado Bom Preço",
      document: "34.567.890/0001-12",
      email: "financeiro@bompreco.com.br",
      authorizedTransportTypeIds: ["transp-van"],
    },
    {
      id: "cli-4",
      name: "Indústria Serra Azul",
      document: "45.678.901/0001-23",
      email: "logistica@serraazul.com.br",
      authorizedTransportTypeIds: [
        "transp-caminhao",
        "transp-carreta",
        "transp-bitruck",
      ],
    },
    {
      id: "cli-5",
      name: "Atacadão Primavera",
      document: "56.789.012/0001-34",
      email: "pedidos@primavera.com.br",
      authorizedTransportTypeIds: ["transp-bitruck"],
    },
  ]
}

function seedItems(): Item[] {
  return [
    {
      id: "item-1",
      sku: "SKU-0001",
      name: "Cimento CP-II 50kg",
      unitPrice: 34.9,
    },
    {
      id: "item-2",
      sku: "SKU-0002",
      name: "Areia média (m³)",
      unitPrice: 89.0,
    },
    { id: "item-3", sku: "SKU-0003", name: "Brita 1 (m³)", unitPrice: 95.5 },
    {
      id: "item-4",
      sku: "SKU-0004",
      name: "Vergalhão CA-50 10mm",
      unitPrice: 42.3,
    },
    {
      id: "item-5",
      sku: "SKU-0005",
      name: "Tijolo cerâmico 8 furos (milheiro)",
      unitPrice: 780.0,
    },
    {
      id: "item-6",
      sku: "SKU-0006",
      name: "Telha de fibrocimento 2,44m",
      unitPrice: 58.9,
    },
    {
      id: "item-7",
      sku: "SKU-0007",
      name: "Cal hidratada 20kg",
      unitPrice: 18.5,
    },
    {
      id: "item-8",
      sku: "SKU-0008",
      name: "Argamassa AC-II 20kg",
      unitPrice: 26.7,
    },
    {
      id: "item-9",
      sku: "SKU-0009",
      name: "Tinta acrílica 18L",
      unitPrice: 289.9,
    },
    {
      id: "item-10",
      sku: "SKU-0010",
      name: "Piso porcelanato 60x60 (m²)",
      unitPrice: 49.9,
    },
  ]
}

function seedSalesOrders(): SalesOrder[] {
  const daysAgo = (days: number) =>
    new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

  const daysAhead = (days: number) =>
    new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

  const schedule = (
    deliveryOffsetDays: number,
    window: Schedule["window"],
    confirmed: boolean,
  ): Schedule => ({
    deliveryDate: daysAhead(deliveryOffsetDays),
    window,
    confirmed,
  })

  const orders: Array<{
    customerId: string
    transportTypeId: string
    status: OrderStatus
    items: SalesOrder["items"]
    schedule?: Schedule
    createdDaysAgo: number
  }> = [
    {
      customerId: "cli-1",
      transportTypeId: "transp-caminhao",
      status: "CRIADA",
      items: [{ itemId: "item-1", quantity: 100, unitPrice: 34.9 }],
      createdDaysAgo: 1,
    },
    {
      customerId: "cli-1",
      transportTypeId: "transp-carreta",
      status: "CRIADA",
      items: [
        { itemId: "item-2", quantity: 10, unitPrice: 89.0 },
        { itemId: "item-3", quantity: 5, unitPrice: 95.5 },
      ],
      createdDaysAgo: 2,
    },
    {
      customerId: "cli-2",
      transportTypeId: "transp-van",
      status: "PLANEJADA",
      items: [{ itemId: "item-8", quantity: 40, unitPrice: 26.7 }],
      createdDaysAgo: 3,
    },
    {
      customerId: "cli-2",
      transportTypeId: "transp-caminhao",
      status: "PLANEJADA",
      items: [{ itemId: "item-9", quantity: 6, unitPrice: 289.9 }],
      createdDaysAgo: 4,
    },
    {
      customerId: "cli-3",
      transportTypeId: "transp-van",
      status: "AGENDADA",
      items: [{ itemId: "item-10", quantity: 30, unitPrice: 49.9 }],
      schedule: schedule(3, "MANHA", true),
      createdDaysAgo: 5,
    },
    {
      customerId: "cli-3",
      transportTypeId: "transp-van",
      status: "AGENDADA",
      items: [{ itemId: "item-7", quantity: 20, unitPrice: 18.5 }],
      schedule: schedule(4, "TARDE", true),
      createdDaysAgo: 6,
    },
    {
      customerId: "cli-4",
      transportTypeId: "transp-bitruck",
      status: "EM_TRANSPORTE",
      items: [{ itemId: "item-5", quantity: 3, unitPrice: 780.0 }],
      schedule: schedule(-1, "MANHA", true),
      createdDaysAgo: 8,
    },
    {
      customerId: "cli-4",
      transportTypeId: "transp-caminhao",
      status: "EM_TRANSPORTE",
      items: [{ itemId: "item-4", quantity: 200, unitPrice: 42.3 }],
      schedule: schedule(-1, "NOITE", true),
      createdDaysAgo: 9,
    },
    {
      customerId: "cli-4",
      transportTypeId: "transp-carreta",
      status: "ENTREGUE",
      items: [{ itemId: "item-6", quantity: 50, unitPrice: 58.9 }],
      schedule: schedule(-5, "TARDE", true),
      createdDaysAgo: 12,
    },
    {
      customerId: "cli-5",
      transportTypeId: "transp-bitruck",
      status: "ENTREGUE",
      items: [{ itemId: "item-1", quantity: 300, unitPrice: 34.9 }],
      schedule: schedule(-7, "MANHA", true),
      createdDaysAgo: 15,
    },
    {
      customerId: "cli-5",
      transportTypeId: "transp-bitruck",
      status: "ENTREGUE",
      items: [
        { itemId: "item-2", quantity: 20, unitPrice: 89.0 },
        { itemId: "item-3", quantity: 20, unitPrice: 95.5 },
      ],
      schedule: schedule(-10, "TARDE", true),
      createdDaysAgo: 20,
    },
    {
      customerId: "cli-1",
      transportTypeId: "transp-caminhao",
      status: "CRIADA",
      items: [{ itemId: "item-1", quantity: 50, unitPrice: 34.9 }],
      createdDaysAgo: 0,
    },
  ]

  return orders.map((order, index) => {
    const createdAt = daysAgo(order.createdDaysAgo)

    return {
      id: `ov-${index + 1}`,
      number: `OV-${String(index + 1).padStart(4, "0")}`,
      customerId: order.customerId,
      transportTypeId: order.transportTypeId,
      items: order.items,
      status: order.status,
      schedule: order.schedule,
      createdAt,
      updatedAt: createdAt,
    }
  })
}

function seedAuditEvents(orders: SalesOrder[]): AuditEvent[] {
  return orders.map((order) => ({
    id: createId("audit"),
    timestamp: order.createdAt,
    actionType: "ORDER_CREATED",
    entity: "SALES_ORDER",
    entityId: order.id,
    newState: order,
  }))
}

function createDb(): Db {
  const customers = seedCustomers()
  const transportTypes = seedTransportTypes()
  const items = seedItems()
  const salesOrders = seedSalesOrders()
  const auditEvents = seedAuditEvents(salesOrders)

  return { customers, transportTypes, items, salesOrders, auditEvents }
}

declare global {
  var __ovgsDb: Db | undefined
}

export function getDb(): Db {
  if (!globalThis.__ovgsDb) {
    globalThis.__ovgsDb = createDb()
  }

  return globalThis.__ovgsDb
}

export function recordAuditEvent(event: {
  actionType: AuditActionType
  entity: AuditEntity
  entityId: string
  previousState?: unknown
  newState?: unknown
}): AuditEvent {
  const db = getDb()

  const auditEvent: AuditEvent = {
    id: createId("audit"),
    timestamp: nowIso(),
    ...event,
  }

  db.auditEvents.push(auditEvent)

  return auditEvent
}

export { createId, nowIso }
