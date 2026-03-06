
export class AppRepository {

    static async clearCache() {
        await db.anime.clear()
    }

    static async getCacheMeta(cacheName: string): Promise<SyncMeta | undefined> {
        return await db.meta.get(cacheName)
    }

    static async setCacheMeta(meta: SyncMeta): Promise<| undefined> {
        await db.meta.put(meta)
    }
}