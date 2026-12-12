<script setup lang="ts">
import { AuChip } from 'audhumla'
import type { TripStatus } from '../api/types'
import { TRIP_STATUS_KEYS, TRIP_STATUS_TONE } from '../constants'

defineProps<{ status: TripStatus }>()
</script>

<template>
  <AuChip :tone="TRIP_STATUS_TONE[status]">{{ $t(TRIP_STATUS_KEYS[status]) }}</AuChip>
</template>
