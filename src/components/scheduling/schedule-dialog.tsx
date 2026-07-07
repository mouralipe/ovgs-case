"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { useScheduleOrder } from "@/hooks/use-sales-orders"
import { ApiError } from "@/lib/api-client"
import {
  scheduleInputSchema,
  type ScheduleInput,
} from "@/lib/validations/schedule"
import type { SalesOrder, ScheduleWindow } from "@/types"

const windowLabels: Record<ScheduleWindow, string> = {
  MANHA: "Manhã",
  TARDE: "Tarde",
  NOITE: "Noite",
}

type ScheduleDialogProps = {
  order: SalesOrder
  trigger: React.ReactNode
}

export function ScheduleDialog({ order, trigger }: ScheduleDialogProps) {
  const [open, setOpen] = useState(false)
  const isRescheduling = Boolean(order.schedule)

  const defaultValues: ScheduleInput = {
    deliveryDate: order.schedule?.deliveryDate ?? "",
    window: order.schedule?.window ?? "MANHA",
  }

  const form = useForm<ScheduleInput>({
    resolver: zodResolver(scheduleInputSchema),
    defaultValues,
  })

  const scheduleOrder = useScheduleOrder()

  async function onSubmit(values: ScheduleInput) {
    try {
      await scheduleOrder.mutateAsync({ id: order.id, input: values })
      toast.success(
        isRescheduling
          ? "Agendamento atualizado com sucesso."
          : "Entrega agendada com sucesso.",
      )
      setOpen(false)
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Não foi possível salvar o agendamento.",
      )
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (nextOpen) {
          form.reset(defaultValues)
        }
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isRescheduling ? "Reagendar entrega" : "Agendar entrega"} —{" "}
            {order.number}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="deliveryDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de entrega</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="window"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Janela de atendimento</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(windowLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={scheduleOrder.isPending}>
                {isRescheduling ? "Confirmar reagendamento" : "Confirmar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
