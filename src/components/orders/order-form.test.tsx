import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { apiClient } from "@/lib/api-client"
import type { SalesOrder } from "@/types"

import { OrderForm } from "./order-form"

const pushMock = jest.fn()

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}))

jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}))

jest.mock("@/lib/api-client", () => {
  const actual = jest.requireActual("@/lib/api-client")

  return {
    ...actual,
    apiClient: {
      customers: { list: jest.fn() },
      transportTypes: { list: jest.fn() },
      items: { list: jest.fn() },
      salesOrders: { create: jest.fn() },
    },
  }
})

const mockedApiClient = jest.mocked(apiClient)

const customer = {
  id: "cli-1",
  name: "Comercial Horizonte Ltda",
  document: "12.345.678/0001-90",
  email: "contato@horizonte.com.br",
  authorizedTransportTypeIds: ["transp-van"],
}

const transportTypes = [
  { id: "transp-van", name: "Van", active: true },
  { id: "transp-caminhao", name: "Caminhão", active: true },
]

const item = {
  id: "item-1",
  sku: "SKU-0001",
  name: "Cimento CP-II 50kg",
  unitPrice: 34.9,
}

const createdOrder: SalesOrder = {
  id: "ov-1",
  number: "OV-0001",
  customerId: customer.id,
  transportTypeId: "transp-van",
  items: [{ itemId: item.id, quantity: 2, unitPrice: item.unitPrice }],
  status: "CRIADA",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

function renderOrderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <OrderForm />
    </QueryClientProvider>,
  )
}

describe("OrderForm", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockedApiClient.customers.list.mockResolvedValue([customer])
    mockedApiClient.transportTypes.list.mockResolvedValue(transportTypes)
    mockedApiClient.items.list.mockResolvedValue([item])
    mockedApiClient.salesOrders.create.mockResolvedValue(createdOrder)
  })

  it("creates a sales order after selecting customer, an authorized transport and an item", async () => {
    const user = userEvent.setup()
    renderOrderForm()

    // Cliente
    const customerTrigger = await screen.findByRole("combobox", {
      name: "Cliente",
    })
    await user.click(customerTrigger)
    await user.click(await screen.findByRole("option", { name: customer.name }))

    // Transporte: só o autorizado para o cliente deve aparecer
    const transportTrigger = screen.getByRole("combobox", {
      name: "Tipo de transporte",
    })
    await user.click(transportTrigger)
    expect(
      screen.queryByRole("option", { name: "Caminhão" }),
    ).not.toBeInTheDocument()
    await user.click(await screen.findByRole("option", { name: "Van" }))

    // Item
    const comboboxes = screen.getAllByRole("combobox")
    const itemTrigger = comboboxes[comboboxes.length - 1]
    await user.click(itemTrigger)
    await user.click(
      await screen.findByRole("option", { name: /Cimento CP-II 50kg/ }),
    )

    await user.click(
      screen.getByRole("button", { name: "Criar Ordem de Venda" }),
    )

    await waitFor(() => {
      expect(mockedApiClient.salesOrders.create).toHaveBeenCalledWith({
        customerId: customer.id,
        transportTypeId: "transp-van",
        items: [{ itemId: item.id, quantity: 1 }],
      })
    })

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith(`/ordens/${createdOrder.id}`)
    })
  })
})
