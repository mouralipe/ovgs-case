"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { ApiError } from "@/lib/api-client"
import {
  transportTypeInputSchema,
  type TransportTypeInput,
} from "@/lib/validations/transport-type"
import {
  useCreateTransportType,
  useUpdateTransportType,
} from "@/hooks/use-transport-types"
import type { TransportType } from "@/types"

type TransportTypeFormDialogProps = {
  transportType?: TransportType
  trigger: React.ReactNode
}

export function TransportTypeFormDialog({
  transportType,
  trigger,
}: TransportTypeFormDialogProps) {
  const [open, setOpen] = useState(false)
  const isEditing = Boolean(transportType)

  const defaultValues: TransportTypeInput = {
    name: transportType?.name ?? "",
    active: transportType?.active ?? true,
  }

  const form = useForm<TransportTypeInput>({
    resolver: zodResolver(transportTypeInputSchema),
    defaultValues,
  })

  const createTransportType = useCreateTransportType()
  const updateTransportType = useUpdateTransportType()
  const isSubmitting =
    createTransportType.isPending || updateTransportType.isPending

  async function onSubmit(values: TransportTypeInput) {
    try {
      if (transportType) {
        await updateTransportType.mutateAsync({
          id: transportType.id,
          input: values,
        })
        toast.success("Tipo de transporte atualizado com sucesso.")
      } else {
        await createTransportType.mutateAsync(values)
        toast.success("Tipo de transporte criado com sucesso.")
      }

      setOpen(false)
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Não foi possível salvar o tipo de transporte.",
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
            {isEditing
              ? "Editar tipo de transporte"
              : "Novo tipo de transporte"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Caminhão" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center gap-2 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        field.onChange(Boolean(checked))
                      }
                    />
                  </FormControl>
                  <FormLabel className="font-normal">Ativo</FormLabel>
                </FormItem>
              )}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                Salvar
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
