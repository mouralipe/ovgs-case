import { Button } from "@/components/ui/button"

type ErrorStateProps = {
  message?: string
  onRetry?: () => void
}

export function ErrorState({
  message = "Não foi possível carregar os dados.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="border-destructive/30 bg-destructive/5 flex flex-col items-center justify-center gap-3 rounded-lg border py-16 text-center">
      <p className="text-destructive text-sm font-medium">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  )
}
