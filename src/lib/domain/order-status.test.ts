import { canTransition, nextStatus } from "./order-status"

describe("order status state machine", () => {
  it("allows each valid transition in the operational flow", () => {
    expect(canTransition("CRIADA", "PLANEJADA")).toBe(true)
    expect(canTransition("PLANEJADA", "AGENDADA")).toBe(true)
    expect(canTransition("AGENDADA", "EM_TRANSPORTE")).toBe(true)
    expect(canTransition("EM_TRANSPORTE", "ENTREGUE")).toBe(true)
  })

  it("rejects transitions that skip steps or go backwards", () => {
    expect(canTransition("CRIADA", "AGENDADA")).toBe(false)
    expect(canTransition("CRIADA", "EM_TRANSPORTE")).toBe(false)
    expect(canTransition("EM_TRANSPORTE", "CRIADA")).toBe(false)
    expect(canTransition("ENTREGUE", "CRIADA")).toBe(false)
  })

  it("has no next status once delivered", () => {
    expect(nextStatus("ENTREGUE")).toBeNull()
    expect(canTransition("ENTREGUE", "ENTREGUE")).toBe(false)
  })

  it("exposes the next status for each non-final state", () => {
    expect(nextStatus("CRIADA")).toBe("PLANEJADA")
    expect(nextStatus("PLANEJADA")).toBe("AGENDADA")
    expect(nextStatus("AGENDADA")).toBe("EM_TRANSPORTE")
    expect(nextStatus("EM_TRANSPORTE")).toBe("ENTREGUE")
  })
})
