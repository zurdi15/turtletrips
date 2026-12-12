import { toast } from 'audhumla'

/**
 * Detalle legible de un error para mostrar en un toast. Los ApiError llegan
 * con el detail de FastAPI ya formateado por api/client.parseError; usar
 * err.message evita el prefijo "Error: " que añadía String(err).
 */
export function errorDetail(err: unknown): string | undefined {
  if (err == null) return undefined
  if (err instanceof Error) return err.message
  return String(err)
}

/** Toasts con tonos y duraciones estandarizados en toda la app. */
export function useNotify() {
  return {
    success(summary: string, detail?: string) {
      toast.success(summary, { description: detail, duration: 3000 })
    },
    info(summary: string, detail?: string) {
      toast.info(summary, { description: detail, duration: 2500 })
    },
    warn(summary: string, detail?: string) {
      toast.warning(summary, { description: detail, duration: 3000 })
    },
    error(summary: string, err?: unknown) {
      toast.danger(summary, { description: errorDetail(err), duration: 5000 })
    },
  }
}
