<template>
    
    <!-- Header -->
    <div v-if="!isMounted">Memuat...</div>
    <div v-else class="">
        <div class="text-lg font-semibold mt-5 mb-3">Top Anime</div>
            <div class="mt-5">
                <!-- Section 1 Slider -->
                <Loader v-if="loadingCarouselAnime"/>
                <UEmpty v-else-if="carouselAnimeList.length == 0"
                    icon="i-lucide-file"
                    title="No top anime found"
                    description="It looks like top anime you search for does not exist,"
                    class="min-h-32"
                />
                <UCarousel
                    v-else
                    v-slot="{ item }"
                    loop
                    arrows
                    :autoplay="{ delay: 2000 }"
                    wheel-gestures
                    :prev="{ variant: 'solid' }"
                    :next="{ variant: 'solid' }"
                    :items="carouselAnimeList"
                    :ui="{
                        item: 'basis-1/5 ps-0',
                        prev: 'sm:start-8',
                        next: 'sm:end-8',
                        container: 'ms-0'
                    }"
                >
                    <div class="relative w-55 h-80 overflow-hidden rounded-xl cursor-pointer" @click.native="getAnimeCarouselById(item.mal_id)">

                        <!-- Image -->
                        <img
                            :src="item.images.webp.image_url"
                            class="w-full h-full object-cover"
                            loading="lazy"
                            @error="handleImageError"
                        />

                        <!-- Gradient Overlay -->
                        <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent"></div>

                        <div class="absolute bottom-3 w-full">
                            <div class="text-white font-semibold mx-4">{{ item.title }}</div>
                            <div class="flex justify-end me-3 gap-2 mt-2">
                                <UBadge
                                    icon="i-lucide-star"
                                    color="warning"
                                    variant="outline"
                                    class="rounded-full"
                                >
                                    {{ item.type }}
                                </UBadge>
                                <UBadge
                                    icon="i-lucide-star"
                                    color="warning"
                                    variant="outline"
                                    class="rounded-full"
                                >
                                    {{ item.score }}
                                </UBadge>
                            </div>
                        </div>

                    </div>
                </UCarousel>        

                <!-- Section 2 Genre list horizontal -->
                <div class="text-lg font-semibold mt-5 mb-3">Genres</div>
                <Loader v-if="loadingGenres"/>
                <div v-else class="w-full flex flex-wrap gap-2">
                    <UBadge
                        v-for="item in getGenreList"
                        as="div"
                        color="warning"
                        :variant="activeGenreId == item.mal_id ? 'solid' : 'outline'"
                        size="md"
                        class="cursor-pointer"
                        @click.native="onSelectGenre(item)"
                    >
                        {{ item.name}} {{ item.count }}
                    </UBadge>
                </div>

                <!-- Section 3 Movie list -->
                <div class="flex justify-between w-full items-center mt-5 my-3">
                    <div ref="animeSectionRef" class="text-lg font-semibold">Anime</div>
                    <UInput v-model="searchByTitle" class="w-100" icon="i-lucide-search" size="xl" variant="outline" placeholder="Search..." />
                </div>
                <div class="min-h-screen">
                    <Loader v-if="loading" />
                    <UEmpty v-else-if="animeList.length == 0"
                        icon="i-lucide-file"
                        title="No anime found"
                        description="It looks like anime you search for does not exist,"
                        class="min-h-screen"
                    />
                    <div v-else class="flex flex-wrap gap-3 justify-between w-full min-h-screen">
                        <div v-for="item in animeList" @click.native="getAnimeById(item.mal_id)" class="relative w-57.5 h-80 overflow-hidden rounded-xl cursor-pointer">
            
                            <!-- Image -->
                            <img
                                :src="item.images.webp.image_url"
                                class="w-full h-full object-cover"
                                loading="lazy"
                                @error="handleImageError"
                            />
            
                            <!-- Gradient Overlay -->
                            <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent"></div>
            
                            <div class="absolute top-3 left-1 w-full">
                                <UBadge
                                    color="warning"
                                    variant="outline"
                                    class="rounded-full"
                                >
                                    {{ item.genres[0]?.name ?? '-' }}
                                </UBadge>
                            </div>
            
                            <div class="absolute bottom-3 w-full">
                                <div class="text-white font-semibold mx-4">{{ item.title }}</div>
                                <div class="flex justify-end me-3 gap-2 mt-2">
                                    <UBadge
                                        icon="i-lucide-star"
                                        color="warning"
                                        variant="outline"
                                        class="rounded-full"
                                    >
                                        {{ item.type }}
                                    </UBadge>
                                    <UBadge
                                        icon="i-lucide-star"
                                        color="warning"
                                        variant="outline"
                                        class="rounded-full"
                                    >
                                        {{ item.score }}
                                    </UBadge>
                                </div>
                            </div>
            
                        </div>
                    </div>
                    <div class="flex justify-center w-full mt-4">
                        <UPagination 
                            v-model:page="animeParams.page" 
                            :total="totalAnimeList"
                            variant="soft"
                            @update:page="onUpdatePage"
                        />
                    </div>
                </div>
            </div>
    </div>

    <!-- Modal detail -->
    <UModal fullscreen description="" title="Detail Anime" :close="{ onClick: () => { showDetailAnimeModal = false } }" :open="showDetailAnimeModal">
        <template #body>
            <UContainer v-if="detailAnime" class="py-6">
                <!-- HEADER SECTION -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <!-- Poster -->
                    <div class="w-full max-w-75 mx-auto md:mx-0">
                        <img
                            :src="detailAnime.images.webp.large_image_url"
                            class="w-full rounded-xl shadow-lg"
                            @error="handleImageError"
                        />
                    </div>
                    <!-- Main Info -->
                    <div class="md:col-span-2 space-y-4">
                        <!-- Title -->
                        <div>
                            <h1 class="text-2xl font-bold">{{ detailAnime.title }}</h1>
                            <p class="text-gray-400">{{ detailAnime.title_japanese }}</p>
                        </div>
                        <!-- Badges -->
                        <div class="flex flex-wrap gap-2">
                            <UBadge color="primary" variant="soft">{{ detailAnime.type }}</UBadge>
                            <UBadge color="warning" variant="soft">⭐ {{ detailAnime.score }}</UBadge>
                            <UBadge color="neutral" variant="soft">Rank #{{ detailAnime.rank }}</UBadge>
                            <UBadge color="success" variant="soft">{{ detailAnime.status }}</UBadge>
                        </div>
                        <!-- Info Grid -->
                        <div class="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span class="text-gray-400">Episodes:</span>
                                <div>{{ detailAnime.episodes || '-' }}</div>
                            </div>
                            <div>
                                <span class="text-gray-400">Duration:</span>
                                <div>{{ detailAnime.duration }}</div>
                            </div>
                            <div>
                            <span class="text-gray-400">Season:</span>
                                <div>
                                    {{ detailAnime.season }} {{ detailAnime.year }}
                                </div>
                            </div>
                            <div>
                                <span class="text-gray-400">Source:</span>
                                <div>{{ detailAnime.source }}</div>
                            </div>
                            <div>
                            <span class="text-gray-400">Rating:</span>
                                <div>{{ detailAnime.rating }}</div>
                            </div>
                            <div>
                            <span class="text-gray-400">Members:</span>
                                <div>{{ detailAnime.members.toLocaleString() }}</div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- GENRES -->
                <div class="mt-6">
                    <h2 class="font-semibold mb-2">Genres</h2>
                    <div class="flex flex-wrap gap-2">
                        <UBadge
                            v-for="genre in detailAnime.genres"
                            :key="genre.mal_id"
                            variant="outline"
                            color="primary"
                            
                        >
                            {{ genre.name }}
                        </UBadge>
                    </div>
                </div>
                <!-- THEMES -->
                <div v-if="detailAnime.themes.length" class="mt-4">
                    <h2 class="font-semibold mb-2">Themes</h2>
                    <div class="flex flex-wrap gap-2">
                        <UBadge
                            v-for="theme in detailAnime.themes"
                            :key="theme.mal_id"
                            variant="outline"
                            color="secondary"
                        >
                            {{ theme.name }}
                        </UBadge>
                    </div>
                </div>
                <!-- DEMOGRAPHICS -->
                <div v-if="detailAnime.demographics.length" class="mt-4">
                    <h2 class="font-semibold mb-2">Demographics</h2>
                    <div class="flex flex-wrap gap-2">
                        <UBadge
                            v-for="demo in detailAnime.demographics"
                            :key="demo.mal_id"
                            variant="soft"
                            color="neutral"
                        >
                            {{ demo.name }}
                        </UBadge>
                    </div>
                </div>
                <!-- SYNOPSIS -->
                <div class="mt-6">
                    <h2 class="font-semibold mb-2">Synopsis</h2>
                    <p class="text-gray-500 leading-relaxed whitespace-pre-line">
                        {{ detailAnime.synopsis }}
                    </p>
                </div>
                <!-- TRAILER -->
                <div v-if="detailAnime.trailer?.embed_url" class="mt-8">
                    <h2 class="font-semibold mb-2">Trailer</h2>
                    <div class="aspect-video">
                        <iframe
                            :src="detailAnime.trailer.embed_url"
                            class="w-full h-full rounded-xl"
                            allowfullscreen
                        ></iframe>
                    </div>
                </div>
            </UContainer>
        </template>
    </UModal>

</template>
<script setup lang="ts">
import { useAnime } from '../composables/useAnime';

const {
    searchByTitle,
    getGenreList,
    loading,
    animeParams,
    totalAnimeList,
    loadingGenres,
    carouselAnimeList,
    loadingCarouselAnime,
    animeList,
    showDetailAnimeModal,
    detailAnime,
    activeGenreId,
    isMounted,
    getAnimeCarouselById,
    onSelectGenre,
    onUpdatePage,
    getAnimeById,
} = useAnime()

const handleImageError = (event: Event) => {
    const img = event.target as HTMLImageElement;

    // cegah infinite loop kalau fallback juga gagal
    if (img.dataset.fallbackApplied) return;

    img.dataset.fallbackApplied = "true";

    if (!navigator.onLine) {
        img.src = "/globe-x.svg";
    } else {
        img.src = "/image-off.svg";
    }
};

</script>
<style>
    
</style>