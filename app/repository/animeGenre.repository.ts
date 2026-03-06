import { db } from "../composables/useDB";
import type { GenreResponse } from "../models/animeGenre.model";

export class AnimeGenreRepository {
    static KEY = "genres-anime"

    static async getAllGenres() {

        const meta = await db.meta.get(this.KEY)
        const isStale = !meta || (Date.now() - new Date(meta.lastSync).getTime() > SYNC_INTERVAL)

        if (isStale) {
            try {

                const { data: genres } = await $fetch<GenreResponse>("https://api.jikan.moe/v4/genres/anime")
                const genreList = genres ?? []

                // Simpan ke IndexedDB  
                await db.genre.bulkPut(genreList)

                // Update sync metadata
                await db.meta.put({
                    key: this.KEY,
                    lastSync: Date.now(),
                })

                return genreList
            } catch {
                return await db.genre.toArray()
            }

        } else {
            return await db.genre.toArray()
        }

    }

}