// Helpers puros para presentar ficheros adjuntos (icono por tipo y tamaño legible)
import { FileIcon, FileTextIcon, ImageIcon } from '@lucide/vue'
import type { Component } from 'vue'

/** icono Lucide por tipo de fichero (con su color en `fileIconTone`) */
export function fileIcon(contentType: string): Component {
  if (contentType === 'application/pdf') return FileTextIcon
  if (contentType.startsWith('image/')) return ImageIcon
  return FileIcon
}

export function fileIconTone(contentType: string): string {
  if (contentType === 'application/pdf') return 'text-red-500'
  if (contentType.startsWith('image/')) return 'text-sky-500'
  return 'text-ink-faint'
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** Extensión de un fichero (".pdf"), vacía si no la tiene */
export function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot > 0 && dot < name.length - 1 ? name.slice(dot) : ''
}
