import { onMounted, ref, computed } from 'vue'
import type { Todo } from '../models/todo.model'
import { useNotification } from './useNotification'
import { TodolistRepository } from '~/repository/todolist.repository'

export const useTodo = () => {

    const { notify } = useNotification()
    const showTodoForm = ref(false)

    const todos = ref<Todo[]>([])
    const editingTodo = ref<Todo | null>(null)
    const searchByTitle = ref('')

    const todosFiltered = computed(() => {
        if (!searchByTitle.value) return todos.value
        return todos.value.filter(todo => todo.title.toLowerCase().includes(searchByTitle.value.toLowerCase()))
    })

    const summary = computed(() => {
        const total = todos.value.length
        const completed = todos.value.filter(todo => todo.completed).length
        return { total, completed }
    })

    const openAdd = () => {
        editingTodo.value = null
        showTodoForm.value = true
    }

    const openEdit = (todo: Todo) => {
        editingTodo.value = { ...todo }
        showTodoForm.value = true
    }

    const loadTodos = async () => {
        todos.value = await TodolistRepository.getAll()
    }

    const addTodo = async (todo: Todo) => {
        const newTodo: Todo = {
            title: todo.title,
            completed: false,
            createdAt: new Date()
        }

        await TodolistRepository.create(newTodo)
        await loadTodos()
        await notify('New Todo Added', {
            body: `Todo "${newTodo.title}" has been added`
        })
        showTodoForm.value = false
    }

    const updateTodo = async (todo: Todo) => {
        if (todo.id && todo) {
            await db.todos.update(todo.id, todo)
            await TodolistRepository.update(todo.id, todo)
            await loadTodos()
            await notify('Todo Updated', {
                body: `Todo "${todo.title}" has been updated`
            })
            showTodoForm.value = false
        }
    }

    const toggleTodo = async (id: number) => {
        const todo = await db.todos.get(id)
        if (todo) {
            await db.todos.update(id, { completed: !todo.completed })
            await loadTodos()
        }
    }

    const deleteTodo = async (id?: number) => {
        if (id) {
            await db.todos.delete(id)
            await loadTodos()
        }
    }

    const handleRowSelection = (selectedRows: Todo) => {
        updateTodo(selectedRows)
    }

    onMounted(async () => {
        await loadTodos()
    })

    return { showTodoForm, todos, editingTodo, todosFiltered, searchByTitle, summary, handleRowSelection, openAdd, openEdit, loadTodos, addTodo, toggleTodo, deleteTodo, updateTodo }
}   