<script setup lang="ts">
// Avatar de viajero sobre Audhumla: la foto encuadrada si hay, si no las
// iniciales sobre el color del viajero (AuAvatar elige la tinta que se lee); en
// xs sin foto, el dot clásico de la app (AuColorDot).
import { AuAvatar, AuColorDot, type AuAvatarSize } from 'audhumla'
import { computed } from 'vue'
import { FALLBACK_COLOR } from '../../theme'
import { focusStyle } from '../../utils/imageFocus'

const props = withDefaults(
  defineProps<{
    name: string
    color?: string | null
    avatarUrl?: string | null
    size?: 'xs' | 'sm' | 'md' | 'xl'
    /** encuadre de la foto (0-1); sin él, centrada */
    focusX?: number | null
    focusY?: number | null
  }>(),
  { color: null, avatarUrl: null, size: 'md', focusX: null, focusY: null },
)

// 16 / 24 / 32 / 96 px, como antes
const SIZES: Record<'xs' | 'sm' | 'md' | 'xl', AuAvatarSize> = { xs: 'xs', sm: 'md', md: 'lg', xl: '3xl' }

const imageStyle = computed(() => ({ objectPosition: focusStyle(props.focusX, props.focusY) }))
</script>

<template>
  <AuColorDot v-if="size === 'xs' && !avatarUrl" :color="color ?? FALLBACK_COLOR" />
  <AuAvatar
    v-else
    :name="name"
    :src="avatarUrl"
    :color="color ?? FALLBACK_COLOR"
    :size="SIZES[size]"
    :image-style="imageStyle"
  />
</template>
