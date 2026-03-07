<template>
    <UModal 
        title="Add New Todo"
        :open="props.isOpen"  
        :close="{ onClick: () => emit('close', false) }"
        description=""
    >
        <template #body>
            <UForm :state="state" class="space-y-4 w-full" @submit="onSubmit">
                <UFormField label="Title" name="title" size="xl">
                    <UInput v-model="state.title" class="w-full"/>
                </UFormField>
                <div class="flex justify-end gap-2">
                    <UButton type="button" variant="soft" color="error" @click="onClose">Cancel</UButton>
                    <UButton type="submit" variant="soft">Save</UButton>
                </div>
            </UForm>
        </template>
    </UModal>
</template>
<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import { ref, watch } from 'vue'
import type { Todo } from '../../models/todo.model'

const emit = defineEmits(['submit', 'close'])
const props = defineProps({
    todo: {
        type: Object as () => Todo | null,
        default: null
    },
    isOpen: {
        type: Boolean,
        default: false
    }
})

const initState = {
    title: '',
    completed: false,
    createdAt: new Date()
}

const state = ref<Todo>({ ...initState })

watch(() => props.todo, (newTodo) => {
    state.value = newTodo ? { ...newTodo } : { ...initState }
}, { immediate: true })

const onSubmit = async (event: FormSubmitEvent<Todo>) => {
    emit('submit', event.data)
    resetState()
}

const onClose = () => {
    resetState()
    emit('close')
}

const resetState = () => {
    state.value = { ...initState }
}
</script>