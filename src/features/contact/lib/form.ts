import type { z } from "zod";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ActionResult } from "@/lib/api/types";

/** Converte os issues do zod no formato `erros` de `ActionResult` (campo → mensagens). */
export function zodErrors(error: z.ZodError): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "_form";
    (errors[key] ??= []).push(issue.message);
  }
  return errors;
}

/** Aplica os `erros` devolvidos por um server action nos campos do react-hook-form. */
export function applyErrors<T extends FieldValues>(result: ActionResult, setError: UseFormSetError<T>) {
  if (!result.errors) return;
  for (const [field, messages] of Object.entries(result.errors)) {
    if (field === "_form" || !messages?.length) continue;
    setError(field as Path<T>, { type: "server", message: messages[0] });
  }
}

/** Mensagem geral de erro (fora dos campos) de um `ActionResult`. */
export function errorMessage(result: ActionResult, fallback = "Não foi possível concluir. Tente novamente.") {
  return result.message ?? result.errors?._form?.[0] ?? fallback;
}
