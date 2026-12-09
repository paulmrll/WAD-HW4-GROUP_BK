<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const api = 'http://localhost:3000'

const posts = ref([])
const loading = ref(true)
const loaded = ref(false)
const busy = ref(false)
const errorMessage = ref('')

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

async function goToLogin() {
  localStorage.removeItem('token')
  await router.replace({ name: 'login' })
}

async function request(path, method = 'GET') {
  const response = await fetch(`${api}${path}`, {
    method,
    credentials: 'include',
  })

  if (response.status === 401 || response.status === 403) {
    await goToLogin()
    return null
  }

  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return response
}

async function loadPosts() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await request('/posts')
    if (!response) return

    posts.value = await response.json()
    loaded.value = true
  } catch {
    errorMessage.value = 'Could not load the posts.'
  } finally {
    loading.value = false
  }
}

async function deleteAll() {
  if (!window.confirm('Delete all posts? This cannot be undone.')) return

  busy.value = true
  errorMessage.value = ''

  try {
    const response = await request('/posts', 'DELETE')
    if (response) posts.value = []
  } catch {
    errorMessage.value = 'Could not confirm deletion. Refresh to check the posts.'
  } finally {
    busy.value = false
  }
}

async function logout() {
  busy.value = true
  errorMessage.value = ''

  try {
    const response = await request('/auth/logout', 'POST')
    if (response) await goToLogin()
  } catch {
    errorMessage.value = 'Could not log out. Please try again.'
  } finally {
    busy.value = false
  }
}

onMounted(loadPosts)
</script>

<template>
  <main class="home">
    <section class="feed" aria-label="Posts">
      <button type="button" :disabled="busy" @click="logout">Logout</button>

      <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>

      <p v-if="loading">Loading posts…</p>
      <button v-else-if="!loaded" type="button" @click="loadPosts">Try again</button>
      <p v-else-if="posts.length === 0">No posts yet.</p>

      <ul v-else class="post-list">
        <li v-for="post in posts" :key="post.id">
          <RouterLink class="post-card" :to="`/posts/${post.id}`">
            <time v-if="post.date" :datetime="post.date">
              {{ dateFormat.format(new Date(post.date)) }}
            </time>
            <p>{{ post.body }}</p>
          </RouterLink>
        </li>
      </ul>

      <div class="actions">
        <RouterLink class="action-link" :to="{ name: 'addpost' }">
          Add post
        </RouterLink>
        <button
          type="button"
          :disabled="busy || loading || posts.length === 0"
          @click="deleteAll"
        >
          Delete all
        </button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.home {
  width: 100%;
  border-radius: 12px;
  background: #d3d8df;
}

.feed {
  display: grid;
  justify-items: center;
  gap: 1rem;
  width: min(100%, 34rem);
  margin: 0 auto;
  padding: 1rem;
  background: white;
}

.post-list {
  display: grid;
  gap: 0.75rem;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.post-card {
  display: block;
  padding: 1rem;
  border-radius: 10px;
  background: #e6e9ed;
  color: #243247;
  text-align: left;
  text-decoration: none;
}

.post-card:hover,
.post-card:focus-visible {
  background: #d7e3ef;
}

.post-card time {
  display: block;
  font-size: 0.85rem;
  text-align: right;
}

.post-card p {
  margin: 0.75rem 0 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.actions {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
}

button,
.action-link {
  padding: 0.45rem 1rem;
  border: 0;
  border-radius: 8px;
  background: #365b86;
  color: white;
  font: inherit;
  text-decoration: none;
  cursor: pointer;
}

button:disabled {
  opacity: 0.55;
  cursor: default;
}
</style>