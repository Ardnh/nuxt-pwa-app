import { db } from "../composables/useDB";
import type { Anime, AnimeResponse } from "../models/anime.model";

export class AnimeRepository {

    static KEY = "anime"

    static async getAllAnime(params: {
        page: number
        limit: number
        q?: string
        type?: string
        status?: string
        order_by?: string
        sort?: string
    }): Promise<{ data: Anime[]; total: number }> {
        try {
            // Cek apakah cache masih fresh
            const meta = await db.meta.get(this.KEY)
            const isStale = !meta || (Date.now() - new Date(meta.lastSync).getTime() > SYNC_INTERVAL)

            if (isStale) {
                // Fetch semua data dari API (tanpa pagination — simpan semua ke IndexedDB)
                const response = await $fetch<AnimeResponse>('https://api.jikan.moe/v4/anime', { params })
                await db.anime.bulkPut(response.data)
                await db.meta.put({ key: this.KEY, lastSync: Date.now() })
            }

        } catch {
            // Kalau fetch gagal (offline), lanjut pakai data lokal
            console.warn('Fetch gagal, menggunakan cache lokal')
        }

        // ─── Query dari IndexedDB ─────────────────────────────
        let collection = db.anime.toCollection()

        // Filter: search
        if (params.q) {
            const q = params.q.toLowerCase()
            collection = collection.filter(anime =>
                anime.title?.toLowerCase().includes(q) ||
                anime.title_english?.toLowerCase().includes(q)
            )
        }

        // Filter: type
        if (params.type) {
            collection = collection.filter(anime =>
                anime.type?.toLowerCase() === params.type!.toLowerCase()
            )
        }

        // Filter: status
        if (params.status) {
            collection = collection.filter(anime =>
                anime.status?.toLowerCase() === params.status!.toLowerCase()
            )
        }

        // Hitung total setelah filter (sebelum pagination)
        const total = await collection.count()

        // Sorting
        let results = await collection.toArray()

        if (params.order_by) {
            results.sort((a, b) => {
                const aVal = a[params.order_by as keyof Anime]
                const bVal = b[params.order_by as keyof Anime]
                if (aVal == null) return 1
                if (bVal == null) return -1
                if (aVal < bVal) return -1
                if (aVal > bVal) return 1
                return 0
            })

            if (params.sort?.toLowerCase() === 'desc') {
                results.reverse()
            }
        }

        // Pagination
        const offset = (params.page - 1) * params.limit
        const data = results.slice(offset, offset + params.limit)

        return { data, total }
    }

    static async getTopAnime(): Promise<Anime[]> {
        const meta = await db.meta.get('top-anime')

        const isStale = !meta || (Date.now() - new Date(meta.lastSync).getTime() > SYNC_INTERVAL)
        if (isStale) {
            try {
                // Fetch dari Jikan API
                const response = await $fetch<{ data: Anime[] }>('https://api.jikan.moe/v4/top/anime', {
                    params: { limit: 15 }
                })

                const animeList = response.data

                console.log("top anime response")
                console.log(response)

                // Simpan ke IndexedDB
                await db.animeCarousel.bulkPut(animeList)

                // Update sync metadata
                await db.meta.put({
                    key: 'top-anime',
                    lastSync: Date.now(),
                })

                return animeList

            } catch (error) {
                // Kalau fetch gagal (offline), fallback ke IndexedDB
                console.warn('Fetch gagal, menggunakan cache lokal:', error)
                return await db.animeCarousel.toArray()
            }

        } else {
            // Ambil dari IndexedDB langsung
            return await db.animeCarousel.toArray()
        }
    }

    static async getAnimeById(mal_id: number): Promise<Anime | undefined> {
        return await db.anime.get(mal_id)
    }

    static async getTopAnimeById(mal_id: number): Promise<Anime | undefined> {
        return await db.animeCarousel.get(mal_id)
    }
}
