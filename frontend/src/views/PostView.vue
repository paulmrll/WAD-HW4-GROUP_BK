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
    <div class="container">
      <h1>A Post</h1>

      <p v-if="loading" class="status">Loading post…</p>
      <p v-else-if="errorMessage" class="status error" role="alert">
        {{ errorMessage }}
      </p>

      <form v-else class="post-form" @submit.prevent="updatePost">
        <div class="field">
          <label for="post-body">Body</label>
          <textarea
            id="post-body"
            v-model="body"
            rows="1"
            :disabled="saving"
            @input="saveMessage = ''"
          ></textarea>
        </div>

        <div class="actions">
          <button
            type="submit"
            class="btn-update"
            :disabled="saving || deleting || !body.trim()"
          >
            {{ saving ? 'Updating…' : 'Update' }}
          </button>

          <button
            type="button"
            class="btn-delete"
            :disabled="saving || deleting"
            @click="deletePost"
          >
            {{ deleting ? 'Deleting…' : 'Delete' }}
          </button>
        </div>

        <p v-if="saveMessage" class="status" role="status">{{ saveMessage }}</p>
      </form>
    </div>
  </main>
</template>

<style scoped>
.container {
  display: grid;
  place-items: center;
  max-width: 560px;
  margin: 24px auto;
  padding: 28px;
  background-color: beige;
  color: #000000;
  border: 1px solid #d4cfc0;
  border-radius: 16px;
}

.container h1 {
  margin-top: 0;
  margin-bottom: 24px;
  font-size: 1.75rem;
  font-weight: 700;
  color: #000000;
}

.post-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: 100%;
}

.field {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  width: 100%;
  justify-content: center;
}

label {
  padding-top: 12px;
  color: #000000;
  font-weight: 600;
  font-size: 1.1rem;
}

textarea {
  width: 100%;
  max-width: 380px;
  min-height: 110px;
  padding: 12px 16px;
  font-size: 1rem;
  line-height: 1.45;
  color: #000000;
  background-color: #ffffff;
  border: 1px solid #888888;
  border-radius: 10px;
  font-family: inherit;
  resize: vertical;
}

.actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 4px;
}

button {
  padding: 10px 24px;
  font-size: 1rem;
  font-weight: 600;
  color: #000000;
  border: 1px solid #888888;
  border-radius: 10px;
  cursor: pointer;
}

.btn-update {
  background-color: #8db1e2;
}

.btn-update:hover:not(:disabled) {
  background-color: #7fa6db;
}

.btn-delete {
  background-color: #e6dfd1;
}

.btn-delete:hover:not(:disabled) {
  background-color: #d6cec0;
}

button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.status {
  margin: 0;
  font-size: 0.95rem;
  color: #000000;
  text-align: center;
}
</style>
