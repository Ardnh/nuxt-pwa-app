<template>
    <!-- Header -->
    <UHeader>
        <template #title>
            <div class="">NUXT PWA</div>
        </template>

        <UNavigationMenu :items="items" />

        <template #right>
            <UColorModeButton />
        </template>
    </UHeader>

    <!-- Main -->
    <UMain>
        <UContainer>
            <slot />
        </UContainer>
    </UMain>

    <UFooter>
        <template #left>
        <p class="text-muted text-sm">Copyright © {{ new Date().getFullYear() }}</p>
        </template>
    </UFooter>
</template>
<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const route = useRoute()

const items = computed<NavigationMenuItem[]>(() => [
    {
        label: 'Home',
        to: '/',
        active: route.path === '/',
    },
    {
        label: 'Todolist',
        to: '/todolist',
        active: route.path.startsWith('/todolist'),
    },
    {
        label: 'Anime News',
        to: '/anime-news',
        active: route.path.startsWith('/anime-news'),
    },
])
</script>