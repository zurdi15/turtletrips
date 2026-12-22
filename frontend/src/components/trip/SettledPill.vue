<script setup lang="ts">
import { AuChip, AuTooltip } from 'audhumla'
</script>

<template>
  <AuTooltip :content="$t('trips.settled.tooltip')" side="bottom">
    <AuChip size="sm" tone="accent" class="tt-pop-in"><template #leading><i class="pi pi-check-circle" /></template>
    {{ $t('trips.settled.label') }}
  </AuChip>
  </AuTooltip>
</template>
