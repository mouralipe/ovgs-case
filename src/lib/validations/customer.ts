import { z } from "zod"

export const customerInputSchema = z.object({
  name: z.string().min(1, "Informe o nome do cliente."),
  document: z.string().min(1, "Informe o CNPJ/CPF do cliente."),
  email: z.email("Informe um e-mail válido."),
  authorizedTransportTypeIds: z
    .array(z.string())
    .min(1, "Selecione ao menos um tipo de transporte autorizado."),
})

export type CustomerInput = z.infer<typeof customerInputSchema>
