<script setup lang="ts">
import { AuTooltip } from 'audhumla'
import Pill from '../ui/Pill.vue'
</script>

<template>
  <AuTooltip :content="$t('trips.settled.tooltip')" side="bottom">
    <Pill color="brand" icon="pi pi-check-circle" pop-in>
    {{ $t('trips.settled.label') }}
  </Pill>
  </AuTooltip>
</template>
