import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue"
import type { Anime } from "../models/anime.model";
import type { Genre } from "../models/animeGenre.model";
import { AnimeGenreRepository } from "~/repository/animeGenre.repository";
import { AnimeRepository } from "~/repository/anime.repository";


export const useAnime = () => {

    const animeSectionRef = ref<HTMLElement | null>(null)

    const animeList = ref<Anime[]>([])
    const carouselAnimeList = ref<Anime[]>([])
    const genreList = ref<Genre[]>([])

    const detailAnime = ref<Anime | null>(null)

    const totalAnimeList = ref(0)
    const searchByTitle = ref("")

    const loading = ref(false);
    const loadingGenres = ref(false)
    const loadingCarouselAnime = ref(false)
    const isMounted = ref(false)

    const syncing = ref(false);
    const syncingGenres = ref(false)
    const syncingCarouselAnime = ref(false)

    const isOfflineData = ref(false);
    const isOfflineGenresData = ref(false);

    const showDetailAnimeModal = ref(false)
    const activeGenreId = ref<string | null>(null)

    const animeParams = ref({
        page: 1,
        limit: 25,
        q: "",
        type: "",
        status: "",
        order_by: "",
        sort: "",
        genres: ""
    })

    const adultGenres = [
        "Ecchi",
        "Harem",
        "Reverse Harem",
        "Magical Sex Shift",
        "Gore",
        "Adult Cast",
        "Hentai",
        "Girls Love",
        "Boys Love",
        "Erotica"
    ]

    const getGenreList = computed(() => {

        const genres = genreList.value.map((item) => { return { ...item, mal_id: item.mal_id.toString() } })
        const totalAnimeOnGenre = genres.reduce((acc, curr) => acc += curr.count, 0)

        return [{ mal_id: "", name: "All", url: "", count: totalAnimeOnGenre }, ...genres].filter((item) => !adultGenres.includes(item.name))
    })

    const onUpdatePage = async (page: number) => {
        animeParams.value.page = page
        await loadAnime()
    }

    const onSelectGenre = async (genre: Genre) => {
        loading.value = true
        animeParams.value.genres = genre.mal_id.toString()
        animeParams.value.page = 1
        animeParams.value.q = ""
        searchByTitle.value = ""
        activeGenreId.value = genre.mal_id.toString()
        const result = await AnimeRepository.getAllAnime(animeParams.value)
        animeList.value = result.data
        totalAnimeList.value = result.total
        loading.value = false
    }

    const getAnimeCarouselById = async (id: number) => {
        detailAnime.value = await AnimeRepository.getTopAnimeById(id) ?? null
        if (detailAnime.value !== null) {
            showDetailAnimeModal.value = true
        }
    }

    const getAnimeById = async (id: number) => {
        detailAnime.value = await AnimeRepository.getAnimeById(id) ?? null
        if (detailAnime.value !== null) {
            showDetailAnimeModal.value = true
        }
    }

    const loadAnimeCarousel = async () => {
        if (loadingCarouselAnime.value) return

        loadingCarouselAnime.value = true
        carouselAnimeList.value = await AnimeRepository.getTopAnime()
        loadingCarouselAnime.value = false
    }

    const loadAnime = async () => {
        if (loading.value) return

        loading.value = true
        const result = await AnimeRepository.getAllAnime(animeParams.value)
        animeList.value = result.data
        totalAnimeList.value = result.total
        loading.value = false
    }

    const loadAnimeGenre = async () => {
        loadingGenres.value = true
        genreList.value = await AnimeGenreRepository.getAllGenres()
        loadingGenres.value = false
    }

    watch(() => searchByTitle.value, async (val) => {
        animeParams.value.q = val
        animeParams.value.page = 1
        await loadAnime()
    })

    onMounted(async () => {
        isMounted.value = true
        await loadAnimeCarousel()
        await loadAnimeGenre()
        await loadAnime()
    })

    onBeforeUnmount(() => {
        animeSectionRef.value = null
        animeList.value = []
        carouselAnimeList.value = []
        genreList.value = []
        detailAnime.value = null
        totalAnimeList.value = 0
        searchByTitle.value = ""
        loading.value = false
        loadingGenres.value = false
        loadingCarouselAnime.value = false
        syncing.value = false
        syncingGenres.value = false
        syncingCarouselAnime.value = false
        isOfflineData.value = false
        isOfflineGenresData.value = false
        showDetailAnimeModal.value = false
        activeGenreId.value = null
    })

    return {
        showDetailAnimeModal,
        getGenreList,
        loading,
        animeList,
        isOfflineData,
        searchByTitle,
        detailAnime,
        animeParams,
        totalAnimeList,
        animeSectionRef,
        loadingGenres,
        carouselAnimeList,
        loadingCarouselAnime,
        activeGenreId,
        isMounted,
        getAnimeCarouselById,
        onSelectGenre,
        onUpdatePage,
        getAnimeById,
    }
}