import type { Customer, SalesOrderItem } from "@/types"

import { DomainError } from "./errors"
import { isTransportAuthorized } from "./transport-authorization"

export type NewSalesOrderInput = {
  customerId: string
  transportTypeId: string
  items: SalesOrderItem[]
}

export function validateNewSalesOrder(
  input: NewSalesOrderInput,
  customer: Pick<Customer, "authorizedTransportTypeIds">,
): void {
  if (input.items.length < 1) {
    throw new DomainError(
      "A Ordem de Venda deve conter ao menos um item.",
      "ORDER_REQUIRES_ITEM",
    )
  }

  if (!isTransportAuthorized(customer, input.transportTypeId)) {
    throw new DomainError(
      "Tipo de transporte não autorizado para este cliente.",
      "TRANSPORT_NOT_AUTHORIZED",
    )
  }
}
