"use client"

import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus, Trash2 } from "lucide-react"
import { useFieldArray, useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useCustomers } from "@/hooks/use-customers"
import { useItems } from "@/hooks/use-items"
import { useCreateSalesOrder } from "@/hooks/use-sales-orders"
import { useTransportTypes } from "@/hooks/use-transport-types"
import { ApiError } from "@/lib/api-client"
import {
  newSalesOrderInputSchema,
  type NewSalesOrderInput,
} from "@/lib/validations/sales-order"

const emptyOrder: NewSalesOrderInput = {
  customerId: "",
  transportTypeId: "",
  items: [{ itemId: "", quantity: 1 }],
}

export function OrderForm() {
  const router = useRouter()

  const { data: customers = [] } = useCustomers()
  const { data: transportTypes = [] } = useTransportTypes()
  const { data: items = [] } = useItems()
  const createSalesOrder = useCreateSalesOrder()

  const form = useForm<NewSalesOrderInput>({
    resolver: zodResolver(newSalesOrderInputSchema),
    defaultValues: emptyOrder,
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  })

  const selectedCustomerId = form.watch("customerId")
  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId)
  const authorizedTransportTypes = selectedCustomer
    ? transportTypes.filter((t) =>
        selectedCustomer.authorizedTransportTypeIds.includes(t.id),
      )
    : []

  async function onSubmit(values: NewSalesOrderInput) {
    try {
      const order = await createSalesOrder.mutateAsync(values)
      toast.success(`Ordem de Venda ${order.number} criada com sucesso.`)
      router.push(`/ordens/${order.id}`)
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Não foi possível criar a Ordem de Venda.",
      )
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-6"
      >
        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cliente</FormLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  form.setValue("transportTypeId", "")
                }}
              >
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="transportTypeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo de transporte</FormLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={!selectedCustomerId}
              >
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        selectedCustomerId
                          ? "Selecione o tipo de transporte"
                          : "Selecione um cliente primeiro"
                      }
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {authorizedTransportTypes.map((transportType) => (
                    <SelectItem key={transportType.id} value={transportType.id}>
                      {transportType.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <FormLabel>Itens</FormLabel>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ itemId: "", quantity: 1 })}
            >
              <Plus className="size-4" />
              Adicionar item
            </Button>
          </div>

          {fields.map((fieldItem, index) => (
            <div key={fieldItem.id} className="flex items-start gap-2">
              <FormField
                control={form.control}
                name={`items.${index}.itemId`}
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecione um item" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {items.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.sku} — {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`items.${index}.quantity`}
                render={({ field }) => (
                  <FormItem className="w-28">
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        step="1"
                        {...field}
                        onChange={(event) =>
                          field.onChange(event.target.valueAsNumber)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={fields.length === 1}
                onClick={() => remove(index)}
                aria-label="Remover item"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/ordens")}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={createSalesOrder.isPending}>
            Criar Ordem de Venda
          </Button>
        </div>
      </form>
    </Form>
  )
}
