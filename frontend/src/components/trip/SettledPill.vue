<script setup lang="ts">
import { CircleCheckIcon } from '@lucide/vue'
import { AuChip, AuIcon, AuTooltip } from 'audhumla'
</script>

<template>
  <AuTooltip :content="$t('trips.settled.tooltip')" side="bottom">
    <AuChip size="sm" tone="accent" class="tt-pop-in"><template #leading><AuIcon :icon="CircleCheckIcon" /></template>
    {{ $t('trips.settled.label') }}
  </AuChip>
  </AuTooltip>
</template>
