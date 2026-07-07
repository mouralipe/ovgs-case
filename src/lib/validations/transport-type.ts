import { z } from "zod"

export const transportTypeInputSchema = z.object({
  name: z.string().min(1, "Informe o nome do tipo de transporte."),
  active: z.boolean().default(true),
})

export type TransportTypeInput = z.infer<typeof transportTypeInputSchema>
