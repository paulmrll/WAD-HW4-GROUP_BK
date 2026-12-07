<script setup>
import { ref } from 'vue'
import { usePostsStore } from '@/stores/posts'

const postsStore = usePostsStore()

const isLoggedIn = ref(true)

const text = ref('');

const addPost = () => {
    if(!isLoggedIn.value) {
        alert('You must be logged in to add post.')
        return
    }

    if(!text.value.trim()) {
        console.log('Cannot add an empty post.')
        return
    }

    postsStore.addPost(text.value)

    console.log('Post added successfully!')
    console.log('Submitting post:', text.value)
    text.value=''
}
</script>

<template>
  <main>
    <div class="container">
    <h2>Add Post</h2>

        <div v-if="isLoggedIn">
            <ul>
                <li>Body</li>
                <!--<li><input :value="text" placeholder="body"/></li>-->
                <li><input v-model="text" placeholder="body"/></li>
            </ul>
            <button type="button" @click="addPost">Add</button> 
        </div>

        <div v-else>
            <p>Please log in to create a post.</p>
        </div>
  </div>

  </main>
</template>

<script>


</script>

<style scoped>
.container {
    place-items: center;
}
ul {
  list-style-type: none;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background-color: #333333;
}
li {
  float: left;
  display: block;
  color: white;
  text-align: center;
  padding: 16px;
  text-decoration: none;
}
</style>
