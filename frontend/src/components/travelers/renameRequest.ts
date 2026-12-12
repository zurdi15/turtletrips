import type { InjectionKey, Ref } from 'vue'

/**
 * Viajero cuyo nombre debe pasar a edición en línea. Lo pide el menú de
 * administración (que vive en la vista, lejos de la fila); la fila que
 * coincide abre su campo y lo vuelve a poner a null.
 */
export const renameRequestKey: InjectionKey<Ref<number | null>> = Symbol('renameRequest')
