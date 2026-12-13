<script setup>
import { ref } from 'vue'
import { usePostsStore } from '@/stores/posts'

//const postsStore = usePostsStore()

//const isLoggedIn = ref(true)

const text = ref('');

const addPost = async () => {
    /*if(!isLoggedIn.value) {
        alert('You must be logged in to add post.')
        return
    }*/

    if(!text.value.trim()) {
        console.log('Cannot add an empty post.')
        return
    }

    const response   = await fetch('http://localhost:3000/posts', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({body: text.value, date: Date.now().toString()}),
    })

    if(response.status === 401 || response.status === 403) {
        return null;
    }

    if(!response.ok) {
        //throw new Error('Request failed (${response.status})')
        throw new Error(`Request failed (${response.status})`)
    }


    //postsStore.addPost(text.value)

    //console.log('Post added successfully!')
    //console.log('Submitting post:', text.value)
    text.value=''
}
</script>

<template>
  <main>
    <div class="container">
      <h2>Add Post</h2>

      <form class="post-form" @submit.prevent="addPost">
        <div class="field">
          <label for="post-body">Body</label>
          <textarea id="post-body" v-model="text" type="text" rows="1" placeholder="body"></textarea>
        </div>
        <button type="submit">Add</button>
      </form>
    </div>
  </main>
</template>

<script>
export default {
  data() {
    return {
      text: ''
    };
  },
  methods: {
    addPost() {
      // Handle adding the post here
    }
  }
};
</script>

<style scoped>
.container {
  display: grid;
  place-items: center;
  max-width: 520px;
  margin: 24px auto;
  padding: 24px;
  background-color: beige;
  color: #000000;
  border: 1px solid #d4cfc0;
  border-radius: 16px;
}

.container h2 {
  margin-top: 0;
  color: #000000;
  margin-bottom: 16px;
}

.post-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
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
  color: #000000;
  font-weight: 100;
  font-size: 150%;
}

textarea {
  width: 100%;
  max-width: 340px;
  padding: 12px 16px;
  font-size: 16px;
  color: #000000;
  background-color: #ffffff;
  border: 1px solid #888888;
  border-radius: 10px;
  font-family: inherit;
  resize: vertical;
}

button {
  padding: 10px 24px;
  font-size: 16px;
  color: #000000;
  background-color: #8db1e2;
  border: 1px solid #888888;
  border-radius: 10px;
  cursor: pointer;
}

button:hover {
  background-color: #7fa6db;
}
</style>
