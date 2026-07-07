import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api-client"
import type { ItemInput } from "@/lib/validations/item"

export const itemsQueryKey = ["items"] as const

export function useItems() {
  return useQuery({
    queryKey: itemsQueryKey,
    queryFn: apiClient.items.list,
  })
}

export function useCreateItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ItemInput) => apiClient.items.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemsQueryKey })
    },
  })
}
