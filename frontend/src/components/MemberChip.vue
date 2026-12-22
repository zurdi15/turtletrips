<script setup lang="ts">
import { XIcon } from '@lucide/vue'
import { AuIcon } from 'audhumla'
import TravelerAvatar from './ui/TravelerAvatar.vue'

// acepta un Traveler completo o proyecciones {name, color} (saldos, CSV…)
interface MemberLike {
  id?: number
  name: string
  color: string | null
  avatar_url?: string | null
  avatar_focus_x?: number
  avatar_focus_y?: number
}

defineProps<{ member: MemberLike; removable?: boolean }>()
defineEmits<{ remove: [event: Event] }>()
</script>

<template>
  <!-- align-middle: en flujo inline (chips del MultiSelect) el chip se ancla
       al centro del line box y no a la baseline — la baseline de un
       inline-flex sale de su primer hijo y aquí depende del contenido (borde
       inferior de la foto 16px vs. dot 8px centrado), lo que subía 4px los
       chips con avatar respecto a los de dot; en contextos flex se ignora -->
  <span
    class="inline-flex items-center align-middle gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-surface-muted text-ink"
  >
    <!-- caja fija: el dot (8px) y la foto (16px) ocupan lo mismo y los chips
         quedan todos con la misma altura, tenga o no avatar el viajero -->
    <span class="w-4 h-4 grid place-items-center overflow-hidden shrink-0">
      <TravelerAvatar
        :name="member.name"
        :color="member.color"
        :avatar-url="member.avatar_url"
        :focus-x="member.avatar_focus_x"
        :focus-y="member.avatar_focus_y"
        size="xs"
      />
    </span>
    {{ member.name }}
    <button
      v-if="removable"
      type="button"
      class="flex items-center text-ink-faint hover:text-ink cursor-pointer"
      :aria-label="$t('common.actions.removeItem', { name: member.name })"
      @click.stop="$emit('remove', $event)"
    >
      <AuIcon :icon="XIcon" />
    </button>
  </span>
</template>
