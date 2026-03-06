import type { Todo } from '../models/todo.model'

export class TodolistRepository {

    // ─── READ ────────────────────────────────────────────────
    static async getAll(): Promise<Todo[]> {
        return await db.todos.orderBy('createdAt').reverse().toArray()
    }

    static async getById(id: number): Promise<Todo | undefined> {
        return await db.todos.get(id)
    }

    static async search(query: string): Promise<Todo[]> {
        return await db.todos
            .filter(t => t.title.toLowerCase().includes(query.toLowerCase()))
            .toArray()
    }

    static async getStats() {
        const all = await db.todos.toArray()
        return {
            total: all.length,
            active: all.filter(t => !t.completed).length,
            completed: all.filter(t => t.completed).length,
        }
    }

    // ─── WRITE ───────────────────────────────────────────────
    static async create(payload: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
        return await db.todos.add({
            ...payload,
            createdAt: new Date(),
        })
    }

    static async update(id: number, changes: Partial<Omit<Todo, 'id' | 'createdAt'>>): Promise<void> {
        await db.todos.update(id, {
            ...changes,
        })
    }

    static async toggle(id: number): Promise<void> {
        const todo = await db.todos.get(id)
        if (!todo) throw new Error(`Todo dengan id ${id} tidak ditemukan`)

        await db.todos.update(id, {
            completed: !todo.completed,
        })
    }

    static async delete(id: number): Promise<void> {
        await db.todos.delete(id)
    }

    static async deleteCompleted(): Promise<number> {
        return await db.todos.where('completed').equals(1).delete()
    }

    static async deleteAll(): Promise<void> {
        await db.todos.clear()
    }
}