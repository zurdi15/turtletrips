<script setup lang="ts">
import { AuButton } from 'audhumla'

defineProps<{ count: number }>()
const open = defineModel<boolean>({ required: true })
</script>

<template>
  <AuButton variant="secondary" @click="open = !open">
    <template #icon><i :class="open ? 'pi pi-chevron-up' : 'pi pi-sliders-h'" /></template>
    {{ $t('common.actions.filters') }}
    <span
      v-if="count"
      class="grid min-w-5 place-items-center rounded-pill bg-accent px-1.5 text-xs font-semibold text-on-accent"
    >{{ count }}</span>
  </AuButton>
</template>
