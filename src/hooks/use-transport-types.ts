import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiClient } from "@/lib/api-client"
import type { TransportTypeInput } from "@/lib/validations/transport-type"

export const transportTypesQueryKey = ["transport-types"] as const

export function useTransportTypes() {
  return useQuery({
    queryKey: transportTypesQueryKey,
    queryFn: apiClient.transportTypes.list,
  })
}

export function useCreateTransportType() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: TransportTypeInput) =>
      apiClient.transportTypes.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transportTypesQueryKey })
    },
  })
}

export function useUpdateTransportType() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TransportTypeInput }) =>
      apiClient.transportTypes.update(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transportTypesQueryKey })
    },
  })
}
