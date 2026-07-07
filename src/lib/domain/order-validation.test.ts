import { DomainError } from "./errors"
import { validateNewSalesOrder } from "./order-validation"

describe("validateNewSalesOrder", () => {
  const customer = { authorizedTransportTypeIds: ["transp-van"] }

  it("throws when the order has no items", () => {
    expect(() =>
      validateNewSalesOrder(
        { customerId: "cli-1", transportTypeId: "transp-van", items: [] },
        customer,
      ),
    ).toThrow(DomainError)
  })

  it("throws with the ORDER_REQUIRES_ITEM code when there are no items", () => {
    try {
      validateNewSalesOrder(
        { customerId: "cli-1", transportTypeId: "transp-van", items: [] },
        customer,
      )
      throw new Error("expected validateNewSalesOrder to throw")
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError)
      expect((error as DomainError).code).toBe("ORDER_REQUIRES_ITEM")
    }
  })

  it("throws when the transport type is not authorized for the customer", () => {
    expect(() =>
      validateNewSalesOrder(
        {
          customerId: "cli-1",
          transportTypeId: "transp-carreta",
          items: [{ itemId: "item-1", quantity: 1, unitPrice: 10 }],
        },
        customer,
      ),
    ).toThrow(/não autorizado/)
  })

  it("does not throw for a valid order with an authorized transport", () => {
    expect(() =>
      validateNewSalesOrder(
        {
          customerId: "cli-1",
          transportTypeId: "transp-van",
          items: [{ itemId: "item-1", quantity: 1, unitPrice: 10 }],
        },
        customer,
      ),
    ).not.toThrow()
  })
})
