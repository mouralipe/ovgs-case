import type { CustomerInput } from "@/lib/validations/customer"
import type { ItemInput } from "@/lib/validations/item"
import type { NewSalesOrderInput } from "@/lib/validations/sales-order"
import type { ScheduleInput } from "@/lib/validations/schedule"
import type { TransportTypeInput } from "@/lib/validations/transport-type"
import type {
  AuditEvent,
  Customer,
  Item,
  OrderStatus,
  SalesOrder,
  TransportType,
} from "@/types"

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

type ApiErrorBody = {
  error?: { code?: string; message?: string }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  })

  if (!response.ok) {
    const body = (await response
      .json()
      .catch(() => null)) as ApiErrorBody | null
    throw new ApiError(
      body?.error?.message ?? "Erro ao comunicar com a API.",
      response.status,
      body?.error?.code,
    )
  }

  return response.json() as Promise<T>
}

export type SalesOrderFilters = {
  status?: OrderStatus
  clienteId?: string
  transporteId?: string
  data?: string
}

function buildQuery(params: Record<string, string | undefined>): string {
  const searchParams = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      searchParams.set(key, value)
    }
  }

  const query = searchParams.toString()

  return query ? `?${query}` : ""
}

export const apiClient = {
  customers: {
    list: () => request<Customer[]>("/clientes"),
    get: (id: string) => request<Customer>(`/clientes/${id}`),
    create: (input: CustomerInput) =>
      request<Customer>("/clientes", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    update: (id: string, input: CustomerInput) =>
      request<Customer>(`/clientes/${id}`, {
        method: "PUT",
        body: JSON.stringify(input),
      }),
  },
  transportTypes: {
    list: () => request<TransportType[]>("/transportes"),
    get: (id: string) => request<TransportType>(`/transportes/${id}`),
    create: (input: TransportTypeInput) =>
      request<TransportType>("/transportes", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    update: (id: string, input: TransportTypeInput) =>
      request<TransportType>(`/transportes/${id}`, {
        method: "PUT",
        body: JSON.stringify(input),
      }),
  },
  items: {
    list: () => request<Item[]>("/itens"),
    create: (input: ItemInput) =>
      request<Item>("/itens", { method: "POST", body: JSON.stringify(input) }),
  },
  salesOrders: {
    list: (filters: SalesOrderFilters = {}) =>
      request<SalesOrder[]>(`/ordens${buildQuery(filters)}`),
    get: (id: string) => request<SalesOrder>(`/ordens/${id}`),
    create: (input: NewSalesOrderInput) =>
      request<SalesOrder>("/ordens", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    updateStatus: (id: string, status: OrderStatus) =>
      request<SalesOrder>(`/ordens/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    schedule: (id: string, input: ScheduleInput) =>
      request<SalesOrder>(`/ordens/${id}/agendamento`, {
        method: "PUT",
        body: JSON.stringify(input),
      }),
  },
  audit: {
    list: (filters: { entidade?: string; entidadeId?: string } = {}) =>
      request<AuditEvent[]>(`/auditoria${buildQuery(filters)}`),
  },
}
