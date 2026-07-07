import { z } from "zod"

import { ORDER_STATUSES } from "@/types"

export const salesOrderItemInputSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().positive("A quantidade deve ser maior que zero."),
})

export const newSalesOrderInputSchema = z.object({
  customerId: z.string().min(1, "Selecione um cliente."),
  transportTypeId: z.string().min(1, "Selecione um tipo de transporte."),
  items: z
    .array(salesOrderItemInputSchema)
    .min(1, "Adicione ao menos um item à Ordem de Venda."),
})

export type NewSalesOrderInput = z.infer<typeof newSalesOrderInputSchema>

export const updateOrderStatusInputSchema = z.object({
  status: z.enum(ORDER_STATUSES),
})

export type UpdateOrderStatusInput = z.infer<
  typeof updateOrderStatusInputSchema
>
