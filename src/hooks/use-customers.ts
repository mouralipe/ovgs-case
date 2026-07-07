import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api-client"
import type { CustomerInput } from "@/lib/validations/customer"

export const customersQueryKey = ["customers"] as const

export function useCustomers() {
  return useQuery({
    queryKey: customersQueryKey,
    queryFn: apiClient.customers.list,
  })
}

export function useCreateCustomer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CustomerInput) => apiClient.customers.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersQueryKey })
    },
  })
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CustomerInput }) =>
      apiClient.customers.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersQueryKey })
    },
  })
}
