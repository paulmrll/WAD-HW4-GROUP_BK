import { defineStore } from 'pinia'
import { ref } from 'vue'

export const usePostsStore = defineStore('posts', () => {
    const posts = ref([])

    function addPost(bodyText) {
        posts.value.push({
            id: Date.now(),
            body: bodyText,
            createdAt: new Date().toLocaleString()
        })
    }

    return {posts, addPost}
})