<script setup lang="ts">
import { LogOutIcon, SettingsIcon, ShieldIcon, UserIcon } from '@lucide/vue'
import { AuMenu, AuTopNav, type AuMenuEntry } from 'audhumla'
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import BrandMark from '../BrandMark.vue'
import TravelerAvatar from '../ui/TravelerAvatar.vue'
import { useMediaQuery } from '../../composables/useMediaQuery'
import { useNavItems } from '../../composables/useNavItems'
import { useSessionStore } from '../../stores/session'

const router = useRouter()
const { t } = useI18n()
const session = useSessionStore()

// en móvil las secciones se van a la barra flotante inferior (AppBottomNav):
// aquí solo quedan el logo y el menú de usuario
const isDesktop = useMediaQuery('(min-width: 640px)')

const { items: navItems, active, pendingTo } = useNavItems()

// --- menú de usuario ---

// menú de usuario: AuMenu (desplegable con ratón, hoja de acciones en táctil);
// el nombre del viajero lo titula y el usuario va como cabecera
const menuItems = computed<AuMenuEntry[]>(() => [
  { type: 'label', label: session.me?.user.username ?? '' },
  { label: t('common.userMenu.profile'), icon: UserIcon, onSelect: () => router.push('/profile') },
  // el panel de administración (usuarios, viajeros, familias): solo admin
  ...(session.isAdmin
    ? [{ label: t('common.userMenu.admin'), icon: ShieldIcon, onSelect: () => router.push('/admin') }]
    : []),
  { label: t('common.userMenu.settings'), icon: SettingsIcon, onSelect: () => router.push('/settings') },
  { type: 'separator' },
  { label: t('common.userMenu.logout'), icon: LogOutIcon, onSelect: logout },
])

async function logout() {
  if (!(await session.logout())) router.push({ name: 'login' })
}
</script>

<template>
  <header class="bg-surface border-b border-line sticky top-0 z-header">
    <div class="max-w-6xl mx-auto px-3 sm:px-4 h-14 relative flex items-center gap-2 sm:gap-4">
      <!-- la tortuga nada al pasar el ratón por el logo -->
      <router-link to="/" class="tt-swim-hover flex items-center gap-2 no-underline shrink-0">
        <BrandMark class="tt-swim-target h-8 w-8 text-ink-heading" />
        <!-- en móvil la cabecera se queda solo con logo y avatar: cabe el nombre -->
        <span class="font-bold text-lg tracking-tight text-ink-heading"
          >turtle<span class="text-emerald-500">trips</span></span
        >
      </router-link>
      <!-- el guion bajo la sección activa viaja de una a otra -->
      <AuTopNav
        v-if="isDesktop"
        class="absolute left-1/2 -translate-x-1/2"
        :items="navItems"
        :active="active"
        :as="RouterLink"
        @select="(to) => (pendingTo = to)"
      />
      <span class="flex-1" />
      <AuMenu v-if="session.me" :items="menuItems" :title="session.me.traveler.name">
        <template #trigger>
          <button
            type="button"
            class="rounded-full transition-shadow hover:shadow-lift shrink-0"
            :aria-label="session.me.traveler.name"
          >
            <TravelerAvatar
              :name="session.me.traveler.name"
              :color="session.me.traveler.color"
              :avatar-url="session.me.traveler.avatar_url"
              :focus-x="session.me.traveler.avatar_focus_x"
              :focus-y="session.me.traveler.avatar_focus_y"
              size="md"
            />
          </button>
        </template>
      </AuMenu>
    </div>
  </header>
</template>
