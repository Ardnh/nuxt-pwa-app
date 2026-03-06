import type { Table } from 'dexie'
import Dexie from 'dexie';
import type { Todo } from '../models/todo.model'
import type { Anime } from '../models/anime.model';
import type { Genre } from '../models/animeGenre.model';

export interface SyncMeta {
    key: string;
    lastSync: number;
}

class AppDatabase extends Dexie {
    todos!: Table<Todo>
    anime!: Table<Anime>
    animeCarousel!: Table<Anime>
    genre!: Table<Genre>
    meta!: Table<SyncMeta, string>

    constructor() {
        super('AppDatabase')
        this.version(1).stores({
            todos: '++id, title, completed, createdAt',
            meta: 'key',
            anime: 'mal_id, title, *genre_ids',
            animeCarousel: 'mal_id, title',
            genre: 'mal_id, name'
        })
    }
}

export const db = new AppDatabase()