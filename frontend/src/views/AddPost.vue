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

        <div>
            <ul>
                <li>Body</li>
                <!--<li><input :value="text" placeholder="body"/></li>-->
                <li><input v-model="text" placeholder="body"/></li>
            </ul>
            <button type="button" @click="addPost">Add</button> 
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
