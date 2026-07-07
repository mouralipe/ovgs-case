import { useQuery } from "@tanstack/react-query"

import { apiClient } from "@/lib/api-client"

export const auditEventsQueryKey = ["audit-events"] as const

export function useAuditEvents(
  filters: { entidade?: string; entidadeId?: string } = {},
) {
  return useQuery({
    queryKey: [...auditEventsQueryKey, filters],
    queryFn: () => apiClient.audit.list(filters),
  })
}
