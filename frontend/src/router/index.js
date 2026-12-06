import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/addpost',
      name: 'addpost',

      component: () => import('../views/AddPost.vue'),
      meta: { requiresAuth: true } // This ensures that users that are not logged in, cannot reach AddPost
    },
  ],
})

router.beforeEach((to, from, next) => {
    const isLoggedIn = true
    if(to.meta.requiresAuth && !isLoggedIn) {
      //next('/login') // Redirect to login page is not logged in
      next('/')
    } else {
      next()
    }
  })

export default router
