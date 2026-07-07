import { auditActionLabels } from "@/components/shared/audit-labels"
import type { AuditEvent } from "@/types"

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
})

export function OrderTimeline({ events }: { events: AuditEvent[] }) {
  if (events.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        Nenhum evento de auditoria registrado.
      </p>
    )
  }

  return (
    <ol className="flex flex-col gap-4">
      {events.map((event) => (
        <li
          key={event.id}
          className="border-primary flex flex-col border-l-2 pl-4"
        >
          <span className="text-sm font-medium">
            {auditActionLabels[event.actionType]}
          </span>
          <span className="text-muted-foreground text-xs">
            {dateTimeFormatter.format(new Date(event.timestamp))}
          </span>
        </li>
      ))}
    </ol>
  )
}
