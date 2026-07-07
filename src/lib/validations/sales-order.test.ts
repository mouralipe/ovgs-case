import { newSalesOrderInputSchema } from "./sales-order"

describe("newSalesOrderInputSchema", () => {
  it("accepts a valid order with customer, transport and at least one item", () => {
    const result = newSalesOrderInputSchema.safeParse({
      customerId: "cli-1",
      transportTypeId: "transp-van",
      items: [{ itemId: "item-1", quantity: 2 }],
    })

    expect(result.success).toBe(true)
  })

  it("rejects an order without items", () => {
    const result = newSalesOrderInputSchema.safeParse({
      customerId: "cli-1",
      transportTypeId: "transp-van",
      items: [],
    })

    expect(result.success).toBe(false)
  })

  it("rejects an order without a selected customer", () => {
    const result = newSalesOrderInputSchema.safeParse({
      customerId: "",
      transportTypeId: "transp-van",
      items: [{ itemId: "item-1", quantity: 1 }],
    })

    expect(result.success).toBe(false)
  })

  it("rejects an item with a non-positive quantity", () => {
    const result = newSalesOrderInputSchema.safeParse({
      customerId: "cli-1",
      transportTypeId: "transp-van",
      items: [{ itemId: "item-1", quantity: 0 }],
    })

    expect(result.success).toBe(false)
  })
})
