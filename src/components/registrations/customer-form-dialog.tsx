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
import { useCreateCustomer, useUpdateCustomer } from "@/hooks/use-customers"
import { useTransportTypes } from "@/hooks/use-transport-types"
import { ApiError } from "@/lib/api-client"
import {
  customerInputSchema,
  type CustomerInput,
} from "@/lib/validations/customer"
import type { Customer } from "@/types"

type CustomerFormDialogProps = {
  customer?: Customer
  trigger: React.ReactNode
}

const emptyValues: CustomerInput = {
  name: "",
  document: "",
  email: "",
  authorizedTransportTypeIds: [],
}

export function CustomerFormDialog({
  customer,
  trigger,
}: CustomerFormDialogProps) {
  const [open, setOpen] = useState(false)
  const isEditing = Boolean(customer)

  const { data: transportTypes = [] } = useTransportTypes()

  const defaultValues: CustomerInput = customer
    ? {
        name: customer.name,
        document: customer.document,
        email: customer.email,
        authorizedTransportTypeIds: customer.authorizedTransportTypeIds,
      }
    : emptyValues

  const form = useForm<CustomerInput>({
    resolver: zodResolver(customerInputSchema),
    defaultValues,
  })

  const createCustomer = useCreateCustomer()
  const updateCustomer = useUpdateCustomer()
  const isSubmitting = createCustomer.isPending || updateCustomer.isPending

  async function onSubmit(values: CustomerInput) {
    try {
      if (customer) {
        await updateCustomer.mutateAsync({ id: customer.id, input: values })
        toast.success("Cliente atualizado com sucesso.")
      } else {
        await createCustomer.mutateAsync(values)
        toast.success("Cliente criado com sucesso.")
      }

      setOpen(false)
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Não foi possível salvar o cliente.",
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
            {isEditing ? "Editar cliente" : "Novo cliente"}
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
                    <Input
                      placeholder="Ex: Comercial Horizonte Ltda"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="document"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CNPJ/CPF</FormLabel>
                  <FormControl>
                    <Input placeholder="00.000.000/0000-00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="contato@empresa.com.br"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="authorizedTransportTypeIds"
              render={() => (
                <FormItem>
                  <FormLabel>Tipos de transporte autorizados</FormLabel>
                  <div className="flex flex-col gap-2">
                    {transportTypes.map((transportType) => (
                      <FormField
                        key={transportType.id}
                        control={form.control}
                        name="authorizedTransportTypeIds"
                        render={({ field }) => {
                          const checked = field.value.includes(transportType.id)

                          return (
                            <FormItem className="flex flex-row items-center gap-2 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={(value) => {
                                    field.onChange(
                                      value
                                        ? [...field.value, transportType.id]
                                        : field.value.filter(
                                            (id) => id !== transportType.id,
                                          ),
                                    )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {transportType.name}
                              </FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                  </div>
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
