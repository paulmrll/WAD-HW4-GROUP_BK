import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import SignUpView from '../views/SignUpView.vue';
import LoginView from '../views/LoginVue.vue';
import PostView from '../views/PostView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true },
    },
    { path: '/signup', name: 'signup', component: SignUpView },
    { path : '/login', name :"login", component : LoginView},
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
    {
      path: '/posts/:id',
      name: 'post',
      component: PostView,
      meta: { requiresAuth: true }
    },
  ],
});

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true;

  const response = await fetch('http://localhost:3000/auth/session', {
    credentials: 'include',
  });

  if (response.status === 401 || response.status === 403) {
    return { name: 'login' };
  }

  if (!response.ok) {
    throw new Error('Could not check the login session.');
  }

  return true;
});

export default router
