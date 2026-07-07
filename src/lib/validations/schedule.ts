import { z } from "zod"

import { SCHEDULE_WINDOWS } from "@/types"

export const scheduleInputSchema = z.object({
  deliveryDate: z.string().min(1, "Informe a data de entrega."),
  window: z.enum(SCHEDULE_WINDOWS),
})

export type ScheduleInput = z.infer<typeof scheduleInputSchema>
