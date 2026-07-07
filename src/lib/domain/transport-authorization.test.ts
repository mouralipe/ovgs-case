import { isTransportAuthorized } from "./transport-authorization"

describe("isTransportAuthorized", () => {
  const customer = {
    authorizedTransportTypeIds: ["transp-van", "transp-caminhao"],
  }

  it("returns true when the transport type is in the customer's authorized list", () => {
    expect(isTransportAuthorized(customer, "transp-van")).toBe(true)
  })

  it("returns false when the transport type is not authorized for the customer", () => {
    expect(isTransportAuthorized(customer, "transp-carreta")).toBe(false)
  })

  it("returns false when the customer has no authorized transport types", () => {
    expect(
      isTransportAuthorized({ authorizedTransportTypeIds: [] }, "transp-van"),
    ).toBe(false)
  })
})
