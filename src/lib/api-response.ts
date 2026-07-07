import { NextResponse } from "next/server"
import { ZodError } from "zod"

import { DomainError } from "@/lib/domain"

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof DomainError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message } },
      { status: 422 },
    )
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Dados inválidos.",
          issues: error.issues,
        },
      },
      { status: 400 },
    )
  }

  if (error instanceof NotFoundError) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: error.message } },
      { status: 404 },
    )
  }

  console.error(error)

  return NextResponse.json(
    { error: { code: "INTERNAL_ERROR", message: "Erro interno do servidor." } },
    { status: 500 },
  )
}

export class NotFoundError extends Error {}
