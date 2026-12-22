import { describe, expect, it } from 'vitest'
import { createRenderer, h, nextTick, reactive, ref } from 'vue'
import type { Trip } from '../api/types'
import { useTripTabData } from './useTripTabData'

// los tests corren en node, sin DOM: un renderer que no pinta basta para que
// el componente pase por setup, render y onMounted
const { createApp } = createRenderer<object, object>({
  createElement: () => ({}),
  createText: () => ({}),
  createComment: () => ({}),
  setText: () => {},
  setElementText: () => {},
  insert: () => {},
  remove: () => {},
  patchProp: () => {},
  parentNode: () => null,
  nextSibling: () => null,
})

function mountTab(load: (id: number) => void | Promise<unknown>, afterFirstLoad?: () => void) {
  const trip = reactive({ id: 1 }) as Trip
  const loading = ref(false)
  const renders: string[] = []
  const app = createApp({
    setup() {
      useTripTabData(() => trip, {
        load(id) {
          loading.value = true
          return load(id)
        },
        afterFirstLoad,
      })
      return () => {
        renders.push(loading.value ? 'skeleton' : 'contenido')
        return h('div')
      }
    },
  })
  app.mount({})
  return { app, trip, renders }
}

describe('useTripTabData', () => {
  it('el primer render ya ve la carga en marcha: nunca pinta la pestaña vacía antes', () => {
    const { app, renders } = mountTab(() => {})
    expect(renders).toEqual(['skeleton'])
    app.unmount()
  })

  it('afterFirstLoad espera a la carga y solo corre una vez; otro viaje recarga', async () => {
    const calls: string[] = []
    let finish = () => {}
    const { app, trip } = mountTab(
      (id) => {
        calls.push(`load ${id}`)
        return new Promise<void>((resolve) => (finish = resolve))
      },
      () => calls.push('after'),
    )
    await nextTick()
    expect(calls).toEqual(['load 1'])
    finish()
    await new Promise((resolve) => setTimeout(resolve))
    expect(calls).toEqual(['load 1', 'after'])

    trip.id = 2
    await nextTick()
    finish()
    await new Promise((resolve) => setTimeout(resolve))
    expect(calls).toEqual(['load 1', 'after', 'load 2'])
    app.unmount()
  })
})
