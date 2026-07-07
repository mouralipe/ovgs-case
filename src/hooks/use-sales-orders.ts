import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiClient, type SalesOrderFilters } from "@/lib/api-client"
import type { NewSalesOrderInput } from "@/lib/validations/sales-order"
import type { ScheduleInput } from "@/lib/validations/schedule"
import type { OrderStatus } from "@/types"

import { auditEventsQueryKey } from "./use-audit-events"

export const salesOrdersQueryKey = ["sales-orders"] as const

export function useSalesOrders(filters: SalesOrderFilters = {}) {
  return useQuery({
    queryKey: [...salesOrdersQueryKey, filters],
    queryFn: () => apiClient.salesOrders.list(filters),
  })
}

export function useSalesOrder(id: string) {
  return useQuery({
    queryKey: [...salesOrdersQueryKey, id],
    queryFn: () => apiClient.salesOrders.get(id),
    enabled: Boolean(id),
  })
}

export function useCreateSalesOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: NewSalesOrderInput) =>
      apiClient.salesOrders.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesOrdersQueryKey })
      queryClient.invalidateQueries({ queryKey: auditEventsQueryKey })
    },
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      apiClient.salesOrders.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesOrdersQueryKey })
      queryClient.invalidateQueries({ queryKey: auditEventsQueryKey })
    },
  })
}

export function useScheduleOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ScheduleInput }) =>
      apiClient.salesOrders.schedule(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: salesOrdersQueryKey })
      queryClient.invalidateQueries({ queryKey: auditEventsQueryKey })
    },
  })
}
