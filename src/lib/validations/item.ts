import { z } from "zod"

export const itemInputSchema = z.object({
  sku: z.string().min(1, "Informe o SKU do item."),
  name: z.string().min(1, "Informe o nome do item."),
  unitPrice: z.number().positive("O preço unitário deve ser maior que zero."),
})

export type ItemInput = z.infer<typeof itemInputSchema>
