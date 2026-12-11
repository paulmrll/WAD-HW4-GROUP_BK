<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const body = ref('')
const loading = ref(true)
const errorMessage = ref('')

const saving = ref(false)
const saveMessage = ref('')

async function updatePost() {
  if (saving.value || !body.value.trim()) return

  const id = route.params.id
  saving.value = true
  saveMessage.value = ''

  try {
    const response = await fetch(`http://localhost:3000/posts/${encodeURIComponent(id)}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: body.value }),
    })

    if (response.status === 401 || response.status === 403) {
      await router.replace({ name: 'login' })
      return
    }

    const result = await response.json()
    if (route.params.id !== id) return

    if (!response.ok) {
      saveMessage.value = result.error || 'Could not update the post.'
      return
    }

    body.value = result.body
    saveMessage.value = 'Post updated.'
  } catch {
    if (route.params.id === id) saveMessage.value = 'Could not confirm the update.'
  } finally {
    saving.value = false
  }
}

const deleting = ref(false)

async function deletePost() {
  if (saving.value || deleting.value) return
  if (!window.confirm('Delete this post?')) return

  const id = route.params.id
  deleting.value = true
  saveMessage.value = ''

  try {
    const response = await fetch(`http://localhost:3000/posts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
    })

    if (response.status === 401 || response.status === 403) {
      await router.replace({ name: 'login' })
      return
    }

    if (route.params.id !== id) return

    if (response.status === 404) {
      errorMessage.value = 'Post not found.'
      return
    }

    if (!response.ok) throw new Error('Delete failed')

    await router.replace({ name: 'home' })
  } catch {
    if (route.params.id === id) {
      saveMessage.value = 'Could not confirm deletion. Refresh to check the post.'
    }
  } finally {
    deleting.value = false
  }
}

watch(
  () => route.params.id,
  async (id, _, onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())

    loading.value = true
    errorMessage.value = ''
    saveMessage.value = ''
    body.value = ''

    try {
      const response = await fetch(`http://localhost:3000/posts/${encodeURIComponent(id)}`, {
        credentials: 'include',
        signal: controller.signal,
      })

      if (response.status === 401 || response.status === 403) {
        await router.replace({ name: 'login' })
        return
      }

      if (response.status === 404) {
        errorMessage.value = 'Post not found.'
        return
      }

      if (!response.ok) throw new Error('Could not load post')

      const post = await response.json()
      body.value = post.body
    } catch {
      if (!controller.signal.aborted) {
        errorMessage.value = 'Could not load the post. Please try again.'
      }
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <main>
    <h1>A Post</h1>

    <p v-if="loading">Loading post…</p>
    <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>

    <form v-else @submit.prevent="updatePost">
        <label for="post-body">Body</label>
        <textarea
            id="post-body"
            v-model="body"
            rows="4"
            :disabled="saving"
            @input="saveMessage = ''"
        ></textarea>

        <button type="submit" :disabled="saving || deleting || !body.trim()">
            {{ saving || deleting ? 'Updating…' : 'Update' }}
        </button>

        <button type="button" :disabled="saving || deleting" @click="deletePost">
            {{ deleting ? 'Deleting…' : 'Delete' }}
        </button>

        <p v-if="saveMessage" role="status">{{ saveMessage }}</p>
    </form>
  </main>
</template>