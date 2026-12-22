import { h, render, type Component } from 'vue'

// Iconos Lucide para lo que se pinta fuera de Vue: marcadores de Leaflet
// (divIcon con HTML en texto) y eventos de FullCalendar (nodos DOM).

/** el icono como nodo SVG suelto */
export function iconElement(icon: Component, props: Record<string, unknown> = {}): SVGElement {
  const host = document.createElement('div')
  render(h(icon, { 'aria-hidden': 'true', ...props }), host)
  const svg = host.firstElementChild!.cloneNode(true) as SVGElement
  render(null, host)
  return svg
}

/** el icono como SVG en texto */
export function iconHtml(icon: Component, props: Record<string, unknown> = {}): string {
  return iconElement(icon, props).outerHTML
}
