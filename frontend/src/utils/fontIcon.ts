import { h, type FunctionalComponent } from 'vue'

const cache = new Map<string, FunctionalComponent>()

/** Adapts an icon-font class (`pi pi-check`, `mdi mdi-map`) to the component that Audhumla's `icon` props expect. */
export function fontIcon(classes: string): FunctionalComponent {
  let component = cache.get(classes)
  if (!component) {
    component = (_, { attrs }) => h('i', { class: [classes, attrs.class], 'aria-hidden': 'true' })
    cache.set(classes, component)
  }
  return component
}
