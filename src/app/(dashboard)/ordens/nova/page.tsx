import { OrderForm } from "@/components/orders/order-form"

export default function NovaOrdemPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Nova Ordem de Venda
      </h1>
      <OrderForm />
    </div>
  )
}
