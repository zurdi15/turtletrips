<script setup lang="ts">
import { AuChip, AuTooltip } from 'audhumla'
import { computed } from 'vue'
import MemberChip from '../MemberChip.vue'
import type { Expense, Traveler } from '../../api/types'

// Quién pagó un gasto, igual en la tabla y en la lista móvil: chip del viajero
// (con su avatar), pill ámbar si salió del fondo común y, si no hay pagador, lo
// que ponga el slot (un guion en la tabla, nada en la lista).
const props = defineProps<{ expense: Expense; memberById: Map<number, Traveler> }>()

const member = computed(() =>
  props.expense.paid_by_id != null
    ? (props.memberById.get(props.expense.paid_by_id) ?? null)
    : null,
)
</script>

<template>
  <AuTooltip v-if="!expense.paid" :content="$t('expenses.table.pendingTooltip')" side="top">
    <AuChip size="sm" tone="warning"><template #leading><i class="pi pi-clock" /></template>
    {{ $t('expenses.table.pendingPill') }}
  </AuChip>
  </AuTooltip>
  <AuTooltip v-if="expense.paid_by_common" :content="$t('expenses.table.commonTooltip')" side="top">
    <AuChip size="sm" tone="warning"><template #leading><i class="pi pi-wallet" /></template>
    {{ $t('expenses.table.commonPill') }}
  </AuChip>
  </AuTooltip>
  <MemberChip v-else-if="member" :member="member" />
  <slot v-else />
</template>
