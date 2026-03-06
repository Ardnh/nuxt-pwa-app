<template>
    
    <!-- Header -->
    <div class="w-full flex justify-center gap-2 my-4">
        <UInput v-model="searchByTitle" icon="i-lucide-search" size="xl" variant="outline" placeholder="Search..." />
        <UButton label="Tambah" variant="soft" icon="i-lucide-plus" @click="openAdd"/>
    </div>

    <!-- Main content -->
    <UBadge size="xl" variant="outline" class="mr-2">{{ summary.total }} todos</UBadge>
    <UBadge size="xl" variant="outline">{{ summary.completed }} completed</UBadge>
    <div class="w-full h-full flex items-center justify-center rounded-2xl border border-gray-200 mt-3">
       <UTable 
            :data="todosFiltered" 
            :columns="columns" 
            class="flex-1" 
        />
    </div>

    <!-- Modal -->
    <TodoForm 
       :is-open="showTodoForm"
       :todo="editingTodo"
       @close="showTodoForm = false"
       @submit="(val: Todo) => editingTodo ? updateTodo(val) : addTodo(val)"
    />

</template>
<script setup lang="ts">
import { resolveComponent, h } from 'vue';
import TodoForm from '../components/modal/TodoForm.vue';
import { useTodo } from '../composables/useTodo';
import type { Todo } from '../models/todo.model';
import type { TableColumn } from '@nuxt/ui';

const { 
    todosFiltered, 
    showTodoForm,
    editingTodo,
    searchByTitle,
    summary,
    openAdd,
    openEdit,
    handleRowSelection,
    addTodo,
    deleteTodo, 
    updateTodo
} = useTodo();

const UCheckbox = resolveComponent('UCheckbox')
const UButton = resolveComponent('UButton')
const UBadge = resolveComponent('UBadge')
const columns: TableColumn<Todo>[] = [
    {
        id: 'actions',
        meta: {
            class: {
                td: 'text-right'
            }
        },
        cell: ({ row }) => {
            return h(UCheckbox, {
                modelValue: row.original.completed,
                size: 'xl',
                'onUpdate:modelValue': (value: boolean) => {
                    row.original.completed = value
                    handleRowSelection(row.original)
                }
            })
        },
        
    },
    {
        accessorKey: 'title',
        header: 'Title',
        cell: ({ row }) => {
            return row.getValue('title')
        }
    },
    {
        accessorKey: 'completed',
        header: 'Status',
        cell: ({ row }) => {
            const color = {
                done: 'success' as const,
                undone: 'error' as const,
            }[row.getValue('completed') ? 'done' : 'undone']

            return h(UBadge, { class: 'capitalize', variant: 'subtle', color }, () =>
                row.getValue('completed') ? 'Done' : 'Undone'
            )
        }
    },
    {
        id: 'actions',
        meta: {
            class: {
                td: 'text-right'
            }
        },
        cell: ({ row }) => {
            return h('div', { class: 'flex gap-2 justify-end' }, [
                h(UButton, {
                    label: 'Edit',
                    color: 'primary',
                    variant: 'soft',
                    size: 'sm',
                    icon: 'i-lucide-pencil',
                    onClick: () => openEdit(row.original)
                }),
                h(UButton, {
                    label: 'Delete',
                    color: 'error',
                    variant: 'soft',
                    size: 'sm',
                    icon: 'i-lucide-trash-2',
                    onClick: () => deleteTodo(row.original.id)
                })
            ])
        }
    }
]

</script>