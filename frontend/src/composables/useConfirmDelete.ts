import { confirm } from 'audhumla'
import { useI18n } from 'vue-i18n'

interface ConfirmActionOptions {
  message: string
  header: string
  /** por defecto "Eliminar" con tono danger */
  acceptLabel?: string
  acceptSeverity?: 'danger' | undefined
  accept: () => void | Promise<void>
}

/**
 * Diálogo de confirmación con los botones estandarizados de la app
 * (Cancelar + acción destructiva). Cubre también los casos no destructivos
 * pasando acceptLabel/acceptSeverity.
 */
export function useConfirmDelete() {
  const { t } = useI18n()
  return async (opts: ConfirmActionOptions) => {
    const acceptLabel = opts.acceptLabel ?? t('common.actions.delete')
    const tone = 'acceptSeverity' in opts && opts.acceptSeverity === undefined ? 'default' : 'danger'
    const confirmed = await confirm({
      title: opts.header,
      description: opts.message,
      confirmLabel: acceptLabel,
      cancelLabel: t('common.actions.cancel'),
      tone,
    })
    if (confirmed) await opts.accept()
  }
}
