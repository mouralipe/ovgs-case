import type { Customer } from "@/types"

export function isTransportAuthorized(
  customer: Pick<Customer, "authorizedTransportTypeIds">,
  transportTypeId: string,
): boolean {
  return customer.authorizedTransportTypeIds.includes(transportTypeId)
}
