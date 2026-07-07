import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { OrderStatus } from "@/types"

const statusLabels: Record<OrderStatus, string> = {
  CRIADA: "Criada",
  PLANEJADA: "Planejada",
  AGENDADA: "Agendada",
  EM_TRANSPORTE: "Em Transporte",
  ENTREGUE: "Entregue",
}

const statusClassNames: Record<OrderStatus, string> = {
  CRIADA: "bg-muted text-muted-foreground",
  PLANEJADA: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  AGENDADA: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  EM_TRANSPORTE:
    "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  ENTREGUE:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
}

export function StatusBadge({
  status,
  className,
}: {
  status: OrderStatus
  className?: string
}) {
  return (
    <Badge
      className={cn("border-transparent", statusClassNames[status], className)}
    >
      {statusLabels[status]}
    </Badge>
  )
}
